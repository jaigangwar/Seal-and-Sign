import type { Request, Response, NextFunction } from 'express';
import { sendError } from './errors.js';

interface RateBucket {
  timestamps: number[];
}

export function createRateLimiter(options: { windowMs: number; maxRequests: number }) {
  const buckets = new Map<string, RateBucket>();

  return (req: Request, res: Response, next: NextFunction) => {
    const ip =
      (typeof req.headers['x-forwarded-for'] === 'string'
        ? req.headers['x-forwarded-for'].split(',')[0].trim()
        : req.ip) || 'unknown';

    const now = Date.now();
    const cutoff = now - options.windowMs;
    const bucket = buckets.get(ip) ?? { timestamps: [] };
    bucket.timestamps = bucket.timestamps.filter((t) => t > cutoff);

    if (bucket.timestamps.length >= options.maxRequests) {
      const oldest = bucket.timestamps[0];
      const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
      res.setHeader('Retry-After', String(retryAfterSeconds));
      return sendError(res, 429, 'rate_limited', {
        message: 'Too many requests. Please wait a moment and try again.',
      });
    }

    bucket.timestamps.push(now);
    buckets.set(ip, bucket);
    next();
  };
}
