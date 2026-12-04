import type { Response } from 'express';
import { ZodError } from 'zod';

export type ErrorCode =
  | 'malformed_request'
  | 'idempotency_key_required'
  | 'unauthenticated'
  | 'forbidden'
  | 'not_found'
  | 'version_conflict'
  | 'invalid_transition'
  | 'idempotency_conflict'
  | 'validation_error'
  | 'rate_limited'
  | 'internal_error';

export function sendError(
  res: Response,
  status: number,
  code: ErrorCode,
  extra?: { message?: string; fields?: Record<string, string> }
) {
  return res.status(status).json({
    code,
    ...(extra?.message ? { message: extra.message } : {}),
    ...(extra?.fields ? { fields: extra.fields } : {}),
  });
}

export function zodToFieldErrors(err: ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.length > 0 ? issue.path.join('.') : 'form';
    if (!fields[key]) {
      fields[key] = issue.message;
    }
  }
  return fields;
}
