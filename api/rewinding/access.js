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

    // Mask Admin email from non-admin users before sending response
    let safeSub = authUser.subscription || null;
    if (safeSub && authUser.role !== 'admin') {
      safeSub = { ...safeSub };
      if (safeSub.approvedBy) safeSub.approvedBy = 'Admin';
      if (Array.isArray(safeSub.history)) {
        safeSub.history = safeSub.history.map(item => {
          const byVal = String(item?.by || '');
          const isSelf = byVal && authUser.email && byVal.toLowerCase() === authUser.email.toLowerCase();
          return {
            ...item,
            by: isSelf ? 'User' : 'Admin'
          };
        });
      }
    }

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
      subscription: safeSub
    });
  } catch (err) {
    const code = err.statusCode || 500;
    return res.status(code).json({
      ok: false,
      error: err.message || 'Access check failed'
    });
  }
};