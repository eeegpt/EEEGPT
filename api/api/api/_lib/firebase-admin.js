const admin = require('firebase-admin');

function getFirebaseAdmin() {
  if (admin.apps.length > 0) return admin;

  const rawJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON || process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!rawJson) {
    throw new Error('Missing FIREBASE_SERVICE_ACCOUNT_JSON environment variable on Vercel.');
  }

  const serviceAccount = typeof rawJson === 'string' ? JSON.parse(rawJson) : rawJson;
  const databaseURL =
    process.env.FIREBASE_DATABASE_URL ||
    'https://innos-eee-world-default-rtdb.asia-southeast1.firebasedatabase.app';

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL
  });

  return admin;
}

function setCorsHeaders(req, res) {
  const origin = req.headers.origin || '';
  const allowed =
    origin === 'https://eeegpt.vercel.app' ||
    origin.endsWith('.vercel.app') ||
    origin.startsWith('http://localhost:') ||
    origin.startsWith('http://127.0.0.1:');

  if (allowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
  } else {
    res.setHeader('Access-Control-Allow-Origin', 'https://eeegpt.vercel.app');
  }
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
}

function isAdminUser(decoded) {
  const adminEmails = String(process.env.EEEGPT_ADMIN_EMAIL || 'inno.eee@hotmail.com')
    .split(',')
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);
  const adminUids = String(process.env.EEEGPT_ADMIN_UID || '')
    .split(',')
    .map(s => s.trim())
    .filter(Boolean);

  const email = String(decoded.email || '').toLowerCase();
  return (email && adminEmails.includes(email)) || adminUids.includes(decoded.uid);
}

async function verifyRewindingRequest(req) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) {
    const err = new Error('Authentication required. Please Sign in with Google.');
    err.statusCode = 401;
    throw err;
  }

  const fb = getFirebaseAdmin();
  const decoded = await fb.auth().verifyIdToken(match[1]);
  const db = fb.database();

  if (isAdminUser(decoded)) {
    return {
      uid: decoded.uid,
      email: decoded.email || '',
      name: decoded.name || 'Admin',
      role: 'admin',
      allowed: true,
      db
    };
  }

  const snap = await db.ref(`rewinding_subscriptions/${decoded.uid}`).once('value');
  const sub = snap.exists() ? snap.val() : null;
  const now = Date.now();
  const isPremium =
    sub &&
    sub.status === 'active' &&
    (!sub.expiresAt || Number(sub.expiresAt) > now);

  return {
    uid: decoded.uid,
    email: decoded.email || '',
    name: decoded.name || '',
    role: isPremium ? 'premium' : 'free',
    allowed: Boolean(isPremium),
    subscription: sub,
    db
  };
}

module.exports = {
  getFirebaseAdmin,
  setCorsHeaders,
  verifyRewindingRequest
};