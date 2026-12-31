const {
  admin,
  setCorsHeaders,
  verifyRewindingRequest,
  computeSubStatus,
  emailToKey
} = require('../_lib/firebase-admin');

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === 'string') {
    try { return JSON.parse(req.body); } catch (e) { return {}; }
  }
  return req.body;
}

module.exports = async function handler(req, res) {
  setCorsHeaders(req, res);

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const authUser = await verifyRewindingRequest(req, { requireAuth: true });
    const db = authUser.db;

    // GET: Admin sees all subscriptions; Normal user sees only own subscription
    if (req.method === 'GET') {
      if (authUser.role !== 'admin') {
        const computed = computeSubStatus(authUser.subscription);
        return res.status(200).json({
          ok: true,
          mine: {
            uid: authUser.uid,
            email: authUser.email,
            name: authUser.name,
            effectiveStatus: computed.effectiveStatus,
            daysLeft: computed.daysLeft,
            subscription: authUser.subscription
          }
        });
      }

      const snap = await db.ref('rewinding_subscriptions').once('value');
      const raw = snap.exists() ? snap.val() : {};
      const items = Object.keys(raw).map(uid => {
        const row = raw[uid] || {};
        const computed = computeSubStatus(row);
        return {
          uid,
          email: row.email || '',
          name: row.name || '',
          plan: row.plan || 'free',
          status: row.status || 'none',
          effectiveStatus: computed.effectiveStatus,
          daysLeft: computed.daysLeft,
          startedAt: row.startedAt || null,
          expiresAt: row.expiresAt || null,
          updatedAt: row.updatedAt || null,
          pendingRequest: row.pendingRequest || null,
          history: Array.isArray(row.history) ? row.history : []
        };
      });

      const order = { pending: 0, active: 1, expired: 2, revoked: 3, none: 4 };
      items.sort((a, b) => {
        const oa = order[a.effectiveStatus] ?? 5;
        const ob = order[b.effectiveStatus] ?? 5;
        if (oa !== ob) return oa - ob;
        return (b.updatedAt || 0) - (a.updatedAt || 0);
      });

      return res.status(200).json({ ok: true, items });
    }

    if (req.method !== 'POST') {
      return res.status(405).json({ ok: false, error: 'Method Not Allowed' });
    }

    const body = parseBody(req);
    const action = String(body.action || '').trim().toLowerCase();
    const now = Date.now();

    // 1. USER SELF-REQUEST SUBSCRIPTION
    if (action === 'request') {
      const planDays = Math.max(1, Number(body.planDuration) || 30);
      const paymentMethod = String(body.paymentMethod || '').trim();
      const trxId = String(body.trxId || '').trim();
      const phone = String(body.phone || '').trim();
      const note = String(body.note || '').trim();

      if (!paymentMethod || !trxId) {
        return res.status(400).json({
          ok: false,
          error: 'Payment method ও Transaction ID দেওয়া বাধ্যতামূলক।'
        });
      }

      const subRef = db.ref(`rewinding_subscriptions/${authUser.uid}`);
      const snap = await subRef.once('value');
      const prev = snap.exists() ? snap.val() : {};
      const computed = computeSubStatus(prev);
      const history = Array.isArray(prev.history) ? [...prev.history] : [];

      const reqObj = {
        planDays,
        paymentMethod,
        trxId,
        phone,
        note,
        requestedAt: now
      };

      history.unshift({
        at: now,
        action: 'requested',
        days: planDays,
        paymentMethod,
        trxId,
        note
      });

      const updated = {
        ...prev,
        uid: authUser.uid,
        email: authUser.email,
        name: authUser.name,
        status: computed.isActive ? 'active' : 'pending',
        pendingRequest: reqObj,
        updatedAt: now,
        history: history.slice(0, 50)
      };

      await subRef.set(updated);
      return res.status(200).json({
        ok: true,
        message: 'Subscription request জমা হয়েছে। Admin যাচাই করে অনুমোদন দেবেন।',
        subscription: updated
      });
    }

    // ALL REMAINING ACTIONS REQUIRE ADMIN
    if (authUser.role !== 'admin') {
      return res.status(403).json({ ok: false, error: 'Only Admin can perform this action.' });
    }

    // 2. ADMIN APPROVE OR EXTEND BY UID
    if (action === 'approve' || action === 'extend') {
      const targetUid = String(body.targetUid || '').trim();
      const days = Math.max(1, Number(body.days) || 30);
      const note = String(body.note || '').trim();

      if (!targetUid) {
        return res.status(400).json({ ok: false, error: 'targetUid is required.' });
      }

      const subRef = db.ref(`rewinding_subscriptions/${targetUid}`);
      const snap = await subRef.once('value');
      const prev = snap.exists() ? snap.val() : {};
      const prevExp = Number(prev.expiresAt || 0);
      const baseTime = (prev.status === 'active' && prevExp > now) ? prevExp : now;
      const newExpiresAt = baseTime + days * 86400000;
      const history = Array.isArray(prev.history) ? [...prev.history] : [];

      history.unshift({
        at: now,
        action,
        days,
        by: authUser.email,
        note: note || (action === 'approve' ? 'Approved by Admin' : 'Extended by Admin')
      });

      const updated = {
        ...prev,
        uid: targetUid,
        plan: 'premium',
        status: 'active',
        startedAt: prev.startedAt || now,
        expiresAt: newExpiresAt,
        approvedBy: authUser.email,
        pendingRequest: null,
        updatedAt: now,
        history: history.slice(0, 50)
      };

      await subRef.set(updated);
      return res.status(200).json({
        ok: true,
        message: `Access ${action === 'approve' ? 'approved' : 'extended'} for ${days} days.`,
        subscription: updated
      });
    }

    // 3. ADMIN REVOKE ACCESS
    if (action === 'revoke') {
      const targetUid = String(body.targetUid || '').trim();
      const note = String(body.note || '').trim();
      if (!targetUid) {
        return res.status(400).json({ ok: false, error: 'targetUid is required.' });
      }

      const subRef = db.ref(`rewinding_subscriptions/${targetUid}`);
      const snap = await subRef.once('value');
      const prev = snap.exists() ? snap.val() : {};
      const history = Array.isArray(prev.history) ? [...prev.history] : [];

      history.unshift({
        at: now,
        action: 'revoked',
        by: authUser.email,
        note: note || 'Access revoked by Admin'
      });

      const updated = {
        ...prev,
        uid: targetUid,
        status: 'revoked',
        revokedBy: authUser.email,
        revokedAt: now,
        updatedAt: now,
        history: history.slice(0, 50)
      };

      await subRef.set(updated);
      return res.status(200).json({
        ok: true,
        message: 'User access revoked.',
        subscription: updated
      });
    }

    // 4. ADMIN DIRECT GRANT BY EMAIL
    if (action === 'grant') {
      const targetEmail = String(body.targetEmail || '').trim().toLowerCase();
      const days = Math.max(1, Number(body.days) || 30);
      const note = String(body.note || '').trim();

      if (!targetEmail || !targetEmail.includes('@')) {
        return res.status(400).json({ ok: false, error: 'Valid targetEmail is required.' });
      }

      try {
        const userRecord = await admin.auth().getUserByEmail(targetEmail);
        const targetUid = userRecord.uid;
        const subRef = db.ref(`rewinding_subscriptions/${targetUid}`);
        const snap = await subRef.once('value');
        const prev = snap.exists() ? snap.val() : {};
        const prevExp = Number(prev.expiresAt || 0);
        const baseTime = (prev.status === 'active' && prevExp > now) ? prevExp : now;
        const newExpiresAt = baseTime + days * 86400000;
        const history = Array.isArray(prev.history) ? [...prev.history] : [];

        history.unshift({
          at: now,
          action: 'granted',
          days,
          by: authUser.email,
          note: note || 'Direct access granted by Admin'
        });

        const updated = {
          ...prev,
          uid: targetUid,
          email: userRecord.email || targetEmail,
          name: userRecord.displayName || prev.name || targetEmail,
          plan: 'premium',
          status: 'active',
          startedAt: prev.startedAt || now,
          expiresAt: newExpiresAt,
          approvedBy: authUser.email,
          pendingRequest: null,
          updatedAt: now,
          history: history.slice(0, 50)
        };

        await subRef.set(updated);
        return res.status(200).json({
          ok: true,
          message: `${targetEmail}-কে ${days} দিনের Premium Access দেওয়া হয়েছে।`,
          subscription: updated
        });
      } catch (lookupErr) {
        if (lookupErr.code === 'auth/user-not-found') {
          await db.ref(`rewinding_preapproved/${emailToKey(targetEmail)}`).set({
            email: targetEmail,
            days,
            note: note || 'Pre-approved by Admin',
            grantedBy: authUser.email,
            grantedAt: now
          });
          return res.status(200).json({
            ok: true,
            preapproved: true,
            message: `${targetEmail} এখনো অ্যাপে Sign-In করেননি—তবে Pre-Approve সেভ করা হয়েছে। ইউজার Sign-In করামাত্রই ${days} দিনের Access চালু হয়ে যাবে!`
          });
        }
        throw lookupErr;
      }
    }

    return res.status(400).json({ ok: false, error: 'Unsupported action: ' + action });
  } catch (err) {
    const code = err.statusCode || 500;
    return res.status(code).json({
      ok: false,
      error: err.message || 'Subscription operation failed'
    });
  }
};