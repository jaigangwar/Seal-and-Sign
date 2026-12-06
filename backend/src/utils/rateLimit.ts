import type { Request, Response, NextFunction } from 'express';
import { createHash } from 'node:crypto';
import { pool } from '../db/pool.js';
import { sendError } from './errors.js';

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const bucket = createHash('sha256').update(req.baseUrl + req.path + '/' + (req.ip || 'unknown')).digest('hex');
    try {
      await pool.query('DELETE FROM request_limits WHERE expires_at <= now()');
      const result = await pool.query(`
        INSERT INTO request_limits AS r (bucket, hits, expires_at)
        VALUES ($1, ARRAY[now()], now() + $2 * interval '1 millisecond')
        ON CONFLICT (bucket) DO UPDATE SET
          hits = ARRAY(SELECT t FROM unnest(r.hits) t WHERE t > now() - $2 * interval '1 millisecond') || now(),
          expires_at = EXCLUDED.expires_at
        WHERE (SELECT count(*) FROM unnest(r.hits) t WHERE t > now() - $2 * interval '1 millisecond') < $3
        RETURNING bucket`, [bucket, options.windowMs, options.maxRequests]);
      if (!result.rowCount) {
        const wait = await pool.query(`SELECT ceil(extract(epoch FROM min(t) + $2 * interval '1 millisecond' - now())) AS seconds
          FROM request_limits, unnest(hits) t WHERE bucket = $1 AND t > now() - $2 * interval '1 millisecond'`, [bucket, options.windowMs]);
        res.setHeader('Retry-After', String(Math.max(1, Number(wait.rows[0].seconds))));
        return sendError(res, 429, 'rate_limited');
      }
      next();
    } catch (err) { next(err); }
  };
}
