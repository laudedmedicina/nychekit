// Minimal single-admin auth for the self-hosted setup.
// POST /api/login with the admin password -> a random session token held in memory.
// Protected write routes require `Authorization: Bearer <token>`.
import { randomBytes } from 'node:crypto';

const tokens = new Set();

export function issueToken() {
  const token = randomBytes(24).toString('hex');
  tokens.add(token);
  return token;
}

export function revokeToken(token) {
  tokens.delete(token);
}

function bearer(req) {
  const h = req.headers.authorization || '';
  return h.startsWith('Bearer ') ? h.slice(7) : null;
}

// Express middleware guarding write endpoints.
export function requireAdmin(req, res, next) {
  const token = bearer(req);
  if (token && tokens.has(token)) return next();
  res.status(401).json({ error: 'Unauthorized. Log in at /api/login.' });
}
