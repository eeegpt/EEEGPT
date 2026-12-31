const { setCorsHeaders, verifyRewindingRequest } = require('../_lib/firebase-admin');
const wireDb = require('../_lib/swg-wire-db');
const { calculateSinglePhase } = require('../_lib/engine-1ph');
const { calculateThreePhase } = require('../_lib/engine-3ph');
const { calculateFromEmptyCore } = require('../_lib/engine-core');
const { attachWindingDiagram } = require('../_lib/winding-diagram');

const DEFAULT_DESIGN_PARAMS = {
  version: 'v1.0.0',
  j1Ph: 4.8,
  j3Ph: 4.8,
  jSubmersible: 7.2,
  bavDefault: 0.48,
  maxToothFluxT: 1.75,
  maxSlotFillPct: 45,
  copperTempCoeff: 0.00393,
  updatedAt: null,
  updatedBy: 'System Default'
};

const ENGINEERING_FORMULAS = [
  {
    group: '1-Phase & 3-Phase EMF / Turns Equation',
    items: [
      { name: 'Synchronous Speed', formula: 'Ns = (120 × f) / P', note: '50Hz: 2P=3000, 4P=1500, 6P=1000, 8P=750 RPM' },
      { name: 'Pole Flux (Φ)', formula: 'Φ = Bav × (π × D / P) × L × Kstack', note: 'D, L in meters; Kstack ≈ 0.94 (Laminated Silicon Steel)' },
      { name: 'Phase Turns (Tph)', formula: 'Tph = Eph / (4.44 × f × Φ × Kw)', note: 'Eph ≈ 0.95 × Vph; Kw = Kd × Kp' },
      { name: 'Distribution Factor (Kd)', formula: 'Kd = sin(q × α / 2) / (q × sin(α / 2))', note: 'q = Z / (3P); α = 180° × P / Z' },
      { name: 'Pitch Factor (Kp)', formula: 'Kp = sin((span / τs) × 90°)', note: '5/6 short-pitch suppresses 5th & 7th harmonics' }
    ]
  },
  {
    group: 'Wire Gauge, Copper & Resistance',
    items: [
      { name: 'Wire Cross-Section', formula: 'A = Icoil / J', note: 'J = 4.3–5.0 A/mm² (Air-cooled), 7.2 A/mm² (Water-cooled Submersible)' },
      { name: 'Mean Length/Turn (MLT)', formula: 'MLT ≈ 2L + k × τp × (span/τs) + 0.07 m', note: 'k ≈ 2.45 (Double Layer) or 2.65 (Single Layer)' },
      { name: 'Resistance at 75°C', formula: 'R75 = R20 × [1 + 0.00393 × (75 − 20)] = R20 × 1.216', note: 'Line-to-Line: Star R_LL = 2 × Rph; Delta R_LL = (2/3) × Rph' }
    ]
  },
  {
    group: '1-Phase Auxiliary & Capacitor Sizing',
    items: [
      { name: 'Run Capacitor (µF)', formula: 'C_run ≈ (Pout × η × 10⁶) / (2π × f × V² × 0.35)', note: 'Rated 440V AC continuous duty; Start cap ≈ 65–75 µF/HP (275V AC)' },
      { name: 'Aux Winding Ratio', formula: 'T_aux ≈ 1.10–1.25 × T_main; A_aux ≈ 0.55–0.70 × A_main', note: '90° electrical phase shift from Main winding' }
    ]
  },
  {
    group: 'Method C — Empty Core Validation Limits',
    items: [
      { name: 'Esson Core Rating', formula: 'SkVA = C0 × D² × L × ns × 60', note: 'C0 ≈ 1.32 (1-Ph), 1.75 (3-Ph), 2.40 (Submersible), 0.65 (Fan)' },
      { name: 'Radial Air Gap (δ)', formula: 'δ = (Stator Bore ID − Rotor OD) / 2', note: 'Safe range: 0.20 mm ≤ δ ≤ 1.80 mm' },
      { name: 'Tooth Flux Density (Bt)', formula: 'Bt = Φ / (Wt × L × 0.94 × (Z/P) × 0.64)', note: 'Must stay ≤ 1.75 Tesla to avoid iron core saturation' },
      { name: 'Slot Fill Factor (Kfill)', formula: 'Kfill = (Nslot × Awire) / Ausable × 100%', note: 'Optimal: 28–45%; Tight warning > 47%' }
    ]
  }
];

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const authUser = await verifyRewindingRequest(req);
    if (!authUser.authenticated || authUser.role !== 'admin' || !authUser.hasFormulaAccess) {
      return res.status(403).json({
        ok: false,
        error: 'Forbidden: Only Admin can access engineering formulas and version control.'
      });
    }

    const db = authUser.db;

    if (req.method === 'GET') {
      let params = { ...DEFAULT_DESIGN_PARAMS };
      let versions = [];
      let recentActivity = [];

      if (db) {
        const [pSnap, vSnap, hSnap] = await Promise.all([
          db.ref('rewinding_config/params').get(),
          db.ref('rewinding_config/versions').get(),
          db.ref('rewinding_history').get()
        ]);

        if (pSnap.exists()) {
          params = { ...params, ...pSnap.val() };
        }
        if (vSnap.exists()) {
          versions = Object.values(vSnap.val() || {})
            .sort((a, b) => (b.at || 0) - (a.at || 0))
            .slice(0, 15);
        }
        if (hSnap.exists()) {
          const allUsers = hSnap.val() || {};
          Object.entries(allUsers).forEach(([uid, items]) => {
            Object.values(items || {}).forEach((entry) => {
              if (entry && entry.id) {
                recentActivity.push({ uid, ...entry });
              }
            });
          });
          recentActivity.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
          recentActivity = recentActivity.slice(0, 30);
        }
      }

      return res.status(200).json({
        ok: true,
        params,
        versions,
        formulas: ENGINEERING_FORMULAS,
        swgTable: Array.isArray(wireDb.SWG_TABLE) ? wireDb.SWG_TABLE : [],
        recentActivity
      });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
      const { action } = body;

      if (action === 'save_params') {
        const nextParams = {
          version: String(body.version || 'v1.0.1').trim(),
          j1Ph: Number(body.j1Ph) || 4.8,
          j3Ph: Number(body.j3Ph) || 4.8,
          jSubmersible: Number(body.jSubmersible) || 7.2,
          bavDefault: Number(body.bavDefault) || 0.48,
          maxToothFluxT: Number(body.maxToothFluxT) || 1.75,
          maxSlotFillPct: Number(body.maxSlotFillPct) || 45,
          copperTempCoeff: 0.00393,
          updatedAt: Date.now(),
          updatedBy: authUser.email
        };

        if (db) {
          await db.ref('rewinding_config/params').set(nextParams);
          await db.ref('rewinding_config/versions').push({
            version: nextParams.version,
            note: String(body.note || 'Updated design parameters').trim(),
            by: authUser.email,
            at: nextParams.updatedAt,
            snapshot: nextParams
          });
        }

        return res.status(200).json({ ok: true, params: nextParams });
      }

      if (action === 'test_calc') {
        const testPayload = body.payload || {};
        const motorType = testPayload.motorType || '1ph_cap_run';
        const method = testPayload.method || 'A';
        const inputs = testPayload.inputs || {};
        const isThreePhase = motorType === '3ph_induction' || String(inputs.phase || '') === '3';

        const design = method === 'C'
          ? calculateFromEmptyCore(testPayload)
          : (isThreePhase ? calculateThreePhase(testPayload) : calculateSinglePhase(testPayload));
        attachWindingDiagram(design, testPayload);

        return res.status(200).json({ ok: true, design });
      }

      return res.status(400).json({ ok: false, error: 'Unknown admin action' });
    }

    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'Admin engineering request failed'
    });
  }
};