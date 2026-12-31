const { setCorsHeaders, verifyRewindingRequest } = require('../_lib/firebase-admin');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const authUser = await verifyRewindingRequest(req);
    if (!authUser.authenticated || !authUser.hasToolAccess) {
      return res.status(403).json({
        ok: false,
        error: 'Premium Subscription Required to access saved winding designs.'
      });
    }

    const db = authUser.db;
    if (!db) {
      return res.status(200).json({ ok: true, items: [] });
    }

    if (req.method === 'GET') {
      const snap = await db.ref(`rewinding_history/${authUser.uid}`).get();
      const raw = snap.exists() ? (snap.val() || {}) : {};
      const items = Object.values(raw)
        .filter(x => x && x.id)
        .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
        .slice(0, 25);

      return res.status(200).json({ ok: true, items });
    }

    if (req.method === 'DELETE') {
      const id = String(req.query?.id || '').trim();
      if (!id) {
        return res.status(400).json({ ok: false, error: 'History ID required' });
      }
      await db.ref(`rewinding_history/${authUser.uid}/${id}`).remove();
      return res.status(200).json({ ok: true, deleted: id });
    }

    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  } catch (err) {
    return res.status(err.statusCode || 500).json({
      ok: false,
      error: err.message || 'History request failed'
    });
  }
};