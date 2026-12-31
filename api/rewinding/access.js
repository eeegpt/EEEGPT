const { setCorsHeaders, verifyRewindingRequest } = require('../_lib/firebase-admin');

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  if (req.method !== 'GET') {
    return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
  }

  try {
    const authUser = await verifyRewindingRequest(req);
    return res.status(200).json({
      ok: true,
      authenticated: authUser.authenticated,
      uid: authUser.uid,
      email: authUser.email,
      name: authUser.name,
      role: authUser.role,
      hasToolAccess: authUser.hasToolAccess,
      hasFormulaAccess: authUser.hasFormulaAccess,
      status: authUser.status,
      daysLeft: authUser.daysLeft,
      subscription: authUser.subscription
    });
  } catch (err) {
    const code = err.statusCode || 500;
    return res.status(code).json({
      ok: false,
      error: err.message || 'Access check failed'
    });
  }
};