const { setCorsHeaders, verifyRewindingRequest } = require('../_lib/firebase-admin');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'GET') return res.status(405).json({ ok: false, error: 'Method Not Allowed' });

  try {
    const authUser = await verifyRewindingRequest(req);
    if (!authUser.authenticated || authUser.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'Admin access required.' });
    }
    if (!authUser.db) {
      return res.status(500).json({ ok: false, error: 'Firebase Admin DB unavailable.' });
    }

    const snap = await authUser.db
      .ref('rewinding_activity_log')
      .orderByChild('at')
      .limitToLast(60)
      .once('value');

    const raw = snap.val() || {};
    const items = Object.values(raw).sort((a, b) => (b.at || 0) - (a.at || 0));

    return res.status(200).json({ ok: true, items });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'Activity log load failed'
    });
  }
};