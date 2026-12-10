import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireStaff, SESSION_COOKIE_NAME } from '../middleware/auth.js';
import { generateSessionToken, sessionDigest, verifyPassword } from '../utils/crypto.js';
import { sendError, zodToFieldErrors } from '../utils/errors.js';
import { createRateLimiter } from '../utils/rateLimit.js';
import { loginSchema } from '../validation/schemas.js';

export const authRouter = Router();

authRouter.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  next();
});

const loginRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000,
  maxRequests: 10,
});

let pendingLogins = 0;
const SESSION_TTL_HOURS = Number(process.env.SESSION_TTL_HOURS || 24);

// POST /api/v1/auth/login
authRouter.post('/login', loginRateLimit, async (req, res) => {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', {
      fields: zodToFieldErrors(parsed.error),
    });
  }

  const email = parsed.data.email.toLowerCase();
  const password = parsed.data.password;

  try {
    const userRes = await pool.query(
      'SELECT id, name, email, password_hash, role, is_active FROM staff_users WHERE email = $1',
      [email]
    );

    if (userRes.rowCount === 0) {
      return sendError(res, 401, 'unauthenticated', { message: 'Invalid email or password.' });
    }

    const user = userRes.rows[0];
    if (pendingLogins >= 4) {
      res.setHeader('Retry-After', '2');
      return sendError(res, 429, 'rate_limited');
    }
    pendingLogins++;
    let matches;
    try { matches = user.is_active && await verifyPassword(password, user.password_hash); }
    finally { pendingLogins--; }
    if (!matches || (process.env.NODE_ENV === 'production' && password === 'ChangeMeNow!2026')) {
      return sendError(res, 401, 'unauthenticated', { message: 'Invalid email or password.' });
    }

    const sessionId = generateSessionToken();
    const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 60 * 60 * 1000);

    await pool.query(
      'INSERT INTO staff_sessions (id, staff_id, expires_at) VALUES ($1, $2, $3)',
      [sessionDigest(sessionId), user.id, expiresAt.toISOString()]
    );

    // Opportunistic cleanup of expired sessions
    pool.query('DELETE FROM staff_sessions WHERE expires_at < NOW()').catch(() => {});

    const isProd = process.env.NODE_ENV === 'production';
    res.cookie(SESSION_COOKIE_NAME, sessionId, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      expires: expiresAt,
      path: '/',
    });

    return res.status(200).json({
      staffId: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    });
  } catch (err) {
    console.error('[auth] Login failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// POST /api/v1/auth/logout
authRouter.post('/logout', requireStaff, async (req, res) => {
  try {
    if (req.sessionId) {
      await pool.query('DELETE FROM staff_sessions WHERE id = $1', [req.sessionId]);
    }
    const isProd = process.env.NODE_ENV === 'production';
    res.clearCookie(SESSION_COOKIE_NAME, {
      httpOnly: true,
      secure: isProd,
      sameSite: 'lax',
      path: '/',
    });
    return res.status(204).send();
  } catch (err) {
    console.error('[auth] Logout failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// GET /api/v1/auth/me
authRouter.get('/me', requireStaff, (req, res) => {
  return res.status(200).json(req.staff);
});
