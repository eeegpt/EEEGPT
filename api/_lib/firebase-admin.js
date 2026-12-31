const admin = require('firebase-admin');

const DEFAULT_DB_URL = 'https://innos-eee-world-default-rtdb.asia-southeast1.firebasedatabase.app';

// আপনার ৪টি Admin Email এখানে কমা দিয়ে রাখতে পারেন অথবা Vercel Env Var (EEEGPT_ADMIN_EMAILS)-এ দেবেন
const DEFAULT_ADMIN_EMAILS = [
  'inno.eee@hotmail.com',
  'hrridoyhasseninno@gmail.com',
  'hrridoy11041999@gmail.com',
  'inno.eee.bd@gmail.com'
];

function getAdminEmails() {
  const envList = String(process.env.EEEGPT_ADMIN_EMAILS || '')
    .split(',')
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
  return Array.from(new Set([...DEFAULT_ADMIN_EMAILS.map(e => e.toLowerCase()), ...envList]));
}

function isAdminEmail(email) {
  if (!email) return false;
  return getAdminEmails().includes(String(email).trim().toLowerCase());
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '*';
  res.setHeader('Access-Control-Allow-Origin', origin);
  res.setHeader('Vary', 'Origin');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function parseServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT || '';
  if (!raw.trim()) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON environment variable on Vercel.');
  }
  const trimmed = raw.trim();
  if (trimmed.startsWith('{')) {
    return JSON.parse(trimmed);
  }
  // Support Base64 encoded service account JSON
  const decoded = Buffer.from(trimmed, 'base64').toString('utf8');
  return JSON.parse(decoded);
}

function getFirebaseAdmin() {
  if (!admin.apps.length) {
    const serviceAccount = parseServiceAccount();
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      databaseURL: process.env.FIREBASE_DATABASE_URL || DEFAULT_DB_URL
    });
  }
  return {
    admin,
    auth: admin.auth(),
    db: admin.database()
  };
}

function emailToKey(email) {
  return Buffer.from(String(email || '').trim().toLowerCase(), 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/g, '');
}

function computeSubStatus(sub) {
  if (!sub || typeof sub !== 'object') {
    return { effectiveStatus: 'none', isActive: false, daysLeft: 0 };
  }
  const rawStatus = String(sub.status || 'none').toLowerCase();
  const now = Date.now();
  const expiresAt = Number(sub.expiresAt || 0);
  const daysLeft = expiresAt > 0 ? Math.ceil((expiresAt - now) / 86400000) : 0;

  if (rawStatus === 'revoked') {
    return { effectiveStatus: 'revoked', isActive: false, daysLeft: 0 };
  }
  if (rawStatus === 'active') {
    if (expiresAt > 0 && now <= expiresAt) {
      return { effectiveStatus: 'active', isActive: true, daysLeft };
    }
    return { effectiveStatus: 'expired', isActive: false, daysLeft: Math.min(0, daysLeft) };
  }
  if (rawStatus === 'pending') {
    return { effectiveStatus: 'pending', isActive: false, daysLeft: 0 };
  }
  return { effectiveStatus: rawStatus || 'none', isActive: false, daysLeft };
}

async function verifyRewindingRequest(req, options = {}) {
  const { auth, db } = getFirebaseAdmin();
  const authHeader = String(req.headers.authorization || '');
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';

  if (!token) {
    if (options.requireAuth || options.requireToolAccess || options.requireAdmin) {
      const err = new Error('Authentication required. Please sign in with Google.');
      err.statusCode = 401;
      throw err;
    }
    return {
      authenticated: false,
      uid: null,
      email: '',
      name: '',
      role: 'guest',
      hasToolAccess: false,
      hasFormulaAccess: false,
      status: 'guest',
      daysLeft: 0,
      subscription: null,
      db
    };
  }

  let decoded;
  try {
    decoded = await auth.verifyIdToken(token);
  } catch (e) {
    const err = new Error('Invalid or expired login session. Please sign in again.');
    err.statusCode = 401;
    throw err;
  }

  const uid = decoded.uid;
  const email = String(decoded.email || '').trim();
  const name = String(decoded.name || decoded.email || 'EEEGPT User').trim();

  if (isAdminEmail(email)) {
    return {
      authenticated: true,
      uid,
      email,
      name,
      role: 'admin',
      hasToolAccess: true,
      hasFormulaAccess: true,
      status: 'admin',
      daysLeft: 9999,
      subscription: null,
      db
    };
  }

  if (options.requireAdmin) {
    const err = new Error('Admin access required.');
    err.statusCode = 403;
    throw err;
  }

  const subRef = db.ref(`rewinding_subscriptions/${uid}`);
  const subSnap = await subRef.once('value');
  let sub = subSnap.exists() ? subSnap.val() : null;

  // Check if admin pre-approved this email before first login
  if ((!sub || sub.status !== 'active') && email) {
    const preRef = db.ref(`rewinding_preapproved/${emailToKey(email)}`);
    const preSnap = await preRef.once('value');
    if (preSnap.exists()) {
      const pre = preSnap.val();
      const now = Date.now();
      const days = Math.max(1, Number(pre.days) || 30);
      const expiresAt = now + days * 86400000;
      const history = Array.isArray(sub && sub.history) ? [...sub.history] : [];
      history.unshift({
        at: now,
        action: 'granted',
        days,
        by: pre.grantedBy || 'admin',
        note: pre.note || 'Pre-approved access activated'
      });
      sub = {
        ...(sub || {}),
        uid,
        email,
        name,
        plan: 'premium',
        status: 'active',
        startedAt: now,
        expiresAt,
        approvedBy: pre.grantedBy || 'admin',
        updatedAt: now,
        history
      };
      await subRef.set(sub);
      await preRef.remove();
    }
  }

  const computed = computeSubStatus(sub);
  const role = computed.isActive ? 'premium' : 'free';
  const result = {
    authenticated: true,
    uid,
    email,
    name,
    role,
    hasToolAccess: computed.isActive,
    hasFormulaAccess: false,
    status: computed.effectiveStatus,
    daysLeft: computed.daysLeft,
    subscription: sub,
    db
  };

  if (options.requireToolAccess && !result.hasToolAccess) {
    const err = new Error('Premium subscription required to use Motor Rewinding Calculator.');
    err.statusCode = 403;
    throw err;
  }

  return result;
}

module.exports = {
  admin,
  setCorsHeaders,
  getFirebaseAdmin,
  isAdminEmail,
  emailToKey,
  computeSubStatus,
  verifyRewindingRequest
};