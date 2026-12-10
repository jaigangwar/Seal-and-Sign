import { sessionDigest } from '../utils/crypto.js';
import type { Request, Response, NextFunction } from 'express';
import { pool } from '../db/pool.js';
import { sendError } from '../utils/errors.js';

export interface StaffUser {
  staffId: string;
  name: string;
  email: string;
  role: 'owner' | 'staff';
}

declare global {
  namespace Express {
    interface Request {
      staff?: StaffUser;
      sessionId?: string;
    }
  }
}

export const SESSION_COOKIE_NAME = process.env.SESSION_COOKIE_NAME || 'ss_staff_session';

export async function requireStaff(req: Request, res: Response, next: NextFunction) {
  res.setHeader('Cache-Control', 'no-store');
  const token = req.cookies?.[SESSION_COOKIE_NAME];
  if (!token || typeof token !== 'string') {
    return sendError(res, 401, 'unauthenticated');
  }

  try {
    const result = await pool.query(
      `SELECT s.id AS session_id, u.id AS staff_id, u.name, u.email, u.role
       FROM staff_sessions s
       JOIN staff_users u ON u.id = s.staff_id
       WHERE s.id = $1 AND s.expires_at > NOW() AND u.is_active = TRUE`,
      [sessionDigest(token)]
    );

    if (result.rowCount === 0) {
      return sendError(res, 401, 'unauthenticated');
    }

    const row = result.rows[0];
    req.sessionId = row.session_id;
    req.staff = {
      staffId: row.staff_id,
      name: row.name,
      email: row.email,
      role: row.role,
    };
    return next();
  } catch (err) {
    console.error('[auth] Session lookup error:', err);
    return sendError(res, 500, 'internal_error');
  }
}

export function requireOwner(req: Request, res: Response, next: NextFunction) {
  if (!req.staff) {
    return sendError(res, 401, 'unauthenticated');
  }
  if (req.staff.role !== 'owner') {
    return sendError(res, 403, 'forbidden');
  }
  return next();
}
