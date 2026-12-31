const { setCorsHeaders, verifyRewindingRequest } = require('../_lib/firebase-admin');
const { calculateSinglePhase } = require('../_lib/engine-1ph');
const { calculateThreePhase } = require('../_lib/engine-3ph');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed. Use POST.' });
  }

  try {
    const authUser = await verifyRewindingRequest(req);
    if (!authUser.allowed) {
      return res.status(403).json({
        error: 'Premium Subscription Required. Please submit your subscription request for approval.'
      });
    }

    const payload = typeof req.body === 'string' ? JSON.parse(req.body) : (req.body || {});
    const { motorType, method, inputs, saveHistory } = payload;

    if (!motorType || !method || !inputs) {
      return res.status(400).json({ error: 'Invalid design payload.' });
    }

    const isThreePhase = motorType === '3ph_induction' || String(inputs.phase || '') === '3';
    const design = isThreePhase ? calculateThreePhase(payload) : calculateSinglePhase(payload);

    // Optional Design History Save to Firebase RTDB
    let historyId = null;
    if (saveHistory !== false && authUser.db) {
      historyId = 'des_' + Date.now();
      const summary = isThreePhase
        ? {
            motorTypeLabel: design.motorTypeLabel,
            connection: design.threePhase.connection,
            layer: design.threePhase.layer,
            swg: design.threePhase.swg,
            turnsPerCoil: design.threePhase.turnsPerCoil,
            pitch: design.threePhase.coilPitch
          }
        : {
            motorTypeLabel: design.motorTypeLabel,
            mainSwg: design.mainWinding.swg,
            mainTurns: design.mainWinding.turnsPerCoil,
            auxSwg: design.auxWinding.swg,
            auxTurns: design.auxWinding.turnsPerCoil,
            capacitor: design.capacitor.runCap !== 'Not Required' ? design.capacitor.runCap : design.capacitor.startCap
          };

      await authUser.db.ref(`rewinding_history/${authUser.uid}/${historyId}`).set({
        id: historyId,
        createdAt: Date.now(),
        motorType,
        method,
        inputs,
        summary
      });
    }

    return res.status(200).json({
      ok: true,
      role: authUser.role,
      historyId,
      design
    });
  } catch (err) {
    const code = err.statusCode || 500;
    return res.status(code).json({
      error: err.message || 'Server error during motor rewinding calculation.'
    });
  }
};