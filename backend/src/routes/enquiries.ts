import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireOwner, requireStaff } from '../middleware/auth.js';
import { generateSessionToken, sessionDigest, hashRequestPayload } from '../utils/crypto.js';
import { sendError, zodToFieldErrors } from '../utils/errors.js';
import { createRateLimiter } from '../utils/rateLimit.js';
import { createEnquirySchema, validTimestamp, patchEnquirySchema, ENQUIRY_STATUSES_SET, EnquiryStatus } from '../validation/schemas.js';

export const enquiriesRouter = Router();

const publicEnquiryRateLimit = createRateLimiter({
  windowMs: 15 * 60 * 1000, // 15 minutes
  maxRequests: 15,
});

const ALLOWED_TRANSITIONS: Record<string, string[]> = {
  received: ['contacted', 'closed'],
  contacted: ['confirmed', 'closed'],
  confirmed: [],
  closed: [],
};

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function serializeEnquiryDetail(row: Record<string, any>) {
  const payload: Record<string, any> = {
    enquiryId: row.id,
    status: row.status,
    createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
    version: row.version,
    serviceType: row.service_type,
    contactName: row.contact_name,
  };
  if (row.contact_email) payload.contactEmail = row.contact_email;
  if (row.contact_phone) payload.contactPhone = row.contact_phone;
  if (row.service_area) payload.serviceArea = row.service_area;
  if (row.timing_preference) payload.timingPreference = row.timing_preference;
  if (row.message) payload.message = row.message;
  if (row.scheduled_at) payload.scheduledAt = new Date(row.scheduled_at).toISOString();
  if (row.meeting_location) payload.meetingLocation = row.meeting_location;
  if (row.agreed_fee_cad_cents !== null && row.agreed_fee_cad_cents !== undefined) {
    payload.agreedFeeCadCents = row.agreed_fee_cad_cents;
  }
  return payload;
}

// A browser obtains a short-lived token for one successful enquiry.
enquiriesRouter.get('/form-token', createRateLimiter({ windowMs: 900000, maxRequests: 90 }), async (_req, res, next) => {
  res.set('Cache-Control', 'no-store');
  try {
    const token = generateSessionToken();
    await pool.query('DELETE FROM enquiry_form_tokens WHERE expires_at <= now()');
    await pool.query('INSERT INTO enquiry_form_tokens (digest) VALUES ($1)', [sessionDigest(token)]);
    return res.json({ formToken: token });
  } catch (err) { next(err); }
});

// POST /api/v1/enquiries (Public)
enquiriesRouter.post('/', publicEnquiryRateLimit, async (req, res) => {
  const idempotencyKey = req.header('Idempotency-Key')?.trim();
  if (!idempotencyKey || idempotencyKey.length > 128) {
    return sendError(res, 400, 'idempotency_key_required', {
      message: 'Idempotency-Key header is required.',
    });
  }

  const parsed = createEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', {
      fields: zodToFieldErrors(parsed.error),
    });
  }

  const { formToken, ...enquiryData } = parsed.data;
  const requestHash = hashRequestPayload(enquiryData);

  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');
    await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1, 0))', [idempotencyKey]);
    const lockedKey = await client.query(
      'SELECT request_hash, receipt FROM idempotency_keys WHERE key = $1 FOR UPDATE',
      [idempotencyKey]
    );
    if (lockedKey.rowCount && lockedKey.rowCount > 0) {
      await client.query('ROLLBACK');
      const stored = lockedKey.rows[0];
      if (stored.request_hash === requestHash) {
        return res.status(201).json(stored.receipt);
      }
      return sendError(res, 409, 'idempotency_conflict', {
        message: 'Idempotency-Key was already used with different enquiry content.',
      });
    }

    const service = await client.query('SELECT 1 FROM services WHERE service_type = $1 AND is_visible FOR SHARE', [enquiryData.serviceType]);
    if (!service.rowCount) {
      await client.query('ROLLBACK');
      return sendError(res, 422, 'validation_error', { fields: { serviceType: 'This service is currently unavailable. Choose another service.' } });
    }
    const verified = formToken && (await client.query(
      'DELETE FROM enquiry_form_tokens WHERE digest = $1 AND expires_at > now() RETURNING digest',
      [sessionDigest(formToken)]
    )).rowCount;
    if (!verified) {
      await client.query('ROLLBACK');
      return sendError(res, 422, 'validation_error', { fields: { formToken: 'Verification expired or unavailable. Retry or contact us directly.' } });
    }
    const insertRes = await client.query(
      `INSERT INTO enquiries (
        service_type,
        contact_name,
        contact_email,
        contact_phone,
        service_area,
        timing_preference,
        message
      ) VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, status, created_at`,
      [
        enquiryData.serviceType,
        enquiryData.contactName,
        enquiryData.contactEmail ?? null,
        enquiryData.contactPhone ?? null,
        enquiryData.serviceArea ?? null,
        enquiryData.timingPreference ?? null,
        enquiryData.message ?? null,
      ]
    );

    const row = insertRes.rows[0];
    const receipt = {
      enquiryId: row.id,
      status: row.status,
      createdAt: new Date(row.created_at).toISOString(),
    };

    await client.query(
      `INSERT INTO idempotency_keys (key, request_hash, enquiry_id, receipt)
       VALUES ($1, $2, $3, $4::jsonb)`,
      [idempotencyKey, requestHash, row.id, JSON.stringify(receipt)]
    );

    await client.query('COMMIT');
    return res.status(201).json(receipt);
  } catch (err: any) {
    await client?.query('ROLLBACK').catch(() => {});
    console.error('[enquiries] Create failed:', err);
    return sendError(res, 500, 'internal_error');
  } finally {
    client?.release();
  }
});

// GET /api/v1/enquiries (Staff)
enquiriesRouter.get('/', requireStaff, async (req, res) => {
  const statusParam = typeof req.query.status === 'string' ? req.query.status.trim() : undefined;
  const cursorParam = typeof req.query.cursor === 'string' ? req.query.cursor.trim() : undefined;

  if (statusParam && !ENQUIRY_STATUSES_SET.has(statusParam as EnquiryStatus)) {
    return sendError(res, 422, 'validation_error', {
      fields: { status: 'Invalid status filter.' },
    });
  }

  let cursorCreatedAt: string | null = null;
  let cursorId: string | null = null;

  if (req.query.cursor !== undefined && !cursorParam) return sendError(res, 400, 'malformed_request', { message: 'Invalid cursor value.' });
  if (cursorParam) {
    try {
      const decoded = JSON.parse(Buffer.from(cursorParam, 'base64url').toString('utf8'));
      if (typeof decoded?.createdAt !== 'string' || !validTimestamp(decoded.createdAt) || !UUID_REGEX.test(decoded.id)) {
        throw new Error('Invalid cursor structure');
      }
      cursorCreatedAt = decoded.createdAt;
      cursorId = decoded.id;
    } catch {
      return sendError(res, 400, 'malformed_request', { message: 'Invalid cursor value.' });
    }
  }

  const pageSize = 50;
  const params: unknown[] = [];
  const conditions: string[] = [];

  if (statusParam) {
    params.push(statusParam);
    conditions.push(`status = $${params.length}`);
  }

  if (cursorCreatedAt && cursorId) {
    params.push(cursorCreatedAt, cursorId);
    conditions.push(`(created_at, id) < ($${params.length - 1}::timestamptz, $${params.length}::uuid)`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  params.push(pageSize + 1);

  try {
    const result = await pool.query(
      `SELECT id, status, created_at, to_char(created_at AT TIME ZONE 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.US"Z"') AS cursor_time, service_type, contact_name, service_area, timing_preference
       FROM enquiries
       ${whereClause}
       ORDER BY created_at DESC, id DESC
       LIMIT $${params.length}`,
      params
    );

    const hasMore = result.rows.length > pageSize;
    const rows = hasMore ? result.rows.slice(0, pageSize) : result.rows;

    const items = rows.map((r) => ({
      enquiryId: r.id,
      status: r.status,
      createdAt: new Date(r.created_at).toISOString(),
      serviceType: r.service_type,
      contactName: r.contact_name,
      ...(r.service_area ? { serviceArea: r.service_area } : {}),
      ...(r.timing_preference ? { timingPreference: r.timing_preference } : {}),
    }));

    let nextCursor: string | null = null;
    if (hasMore && rows.length > 0) {
      const last = rows[rows.length - 1];
      nextCursor = Buffer.from(
        JSON.stringify({
          createdAt: last.cursor_time,
          id: last.id,
        }),
        'utf8'
      ).toString('base64url');
    }

    return res.status(200).json({ items, nextCursor });
  } catch (err) {
    console.error('[enquiries] List failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// GET /api/v1/enquiries/:enquiryId (Staff)
enquiriesRouter.get('/:enquiryId', requireStaff, async (req, res) => {
  const enquiryId = Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId;
  if (!UUID_REGEX.test(enquiryId)) {
    return sendError(res, 404, 'not_found');
  }

  try {
    const result = await pool.query('SELECT * FROM enquiries WHERE id = $1', [enquiryId]);
    if (result.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    return res.status(200).json(serializeEnquiryDetail(result.rows[0]));
  } catch (err) {
    console.error('[enquiries] Detail failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// PATCH /api/v1/enquiries/:enquiryId (Staff)
enquiriesRouter.patch('/:enquiryId', requireStaff, async (req, res) => {
  const enquiryId = Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId;
  if (!UUID_REGEX.test(enquiryId)) {
    return sendError(res, 404, 'not_found');
  }

  const parsed = patchEnquirySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', {
      fields: zodToFieldErrors(parsed.error),
    });
  }

  const { version, status, scheduledAt, meetingLocation, agreedFeeCadCents } = parsed.data;
  let client;
  try {
    client = await pool.connect();
    await client.query('BEGIN');

    const currentRes = await client.query('SELECT * FROM enquiries WHERE id = $1 FOR UPDATE', [
      enquiryId,
    ]);
    if (currentRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 404, 'not_found');
    }

    const current = currentRes.rows[0];
    if (current.version !== version) {
      await client.query('ROLLBACK');
      return sendError(res, 409, 'version_conflict', {
        message: 'This enquiry changed. Reload to see the latest.',
      });
    }

    const allowedNext = ALLOWED_TRANSITIONS[current.status] ?? [];
    if (!allowedNext.includes(status)) {
      await client.query('ROLLBACK');
      return sendError(res, 409, 'invalid_transition', {
        message: `Cannot transition enquiry from '${current.status}' to '${status}'.`,
      });
    }

    const updatedRes = await client.query(
      `UPDATE enquiries
       SET status = $1,
           scheduled_at = CASE WHEN $1 = 'confirmed' THEN $2::timestamptz ELSE scheduled_at END,
           meeting_location = CASE WHEN $1 = 'confirmed' THEN $3 ELSE meeting_location END,
           agreed_fee_cad_cents = CASE WHEN $1 = 'confirmed' THEN $4 ELSE agreed_fee_cad_cents END,
           version = version + 1,
           updated_at = NOW()
       WHERE id = $5 AND version = $6
       RETURNING *`,
      [
        status,
        scheduledAt ? new Date(scheduledAt).toISOString() : null,
        meetingLocation ?? null,
        agreedFeeCadCents ?? null,
        enquiryId,
        version,
      ]
    );

    if (updatedRes.rowCount === 0) {
      await client.query('ROLLBACK');
      return sendError(res, 409, 'version_conflict', {
        message: 'This enquiry changed. Reload to see the latest.',
      });
    }

    await client.query('COMMIT');
    return res.status(200).json(serializeEnquiryDetail(updatedRes.rows[0]));
  } catch (err) {
    await client?.query('ROLLBACK').catch(() => {});
    console.error('[enquiries] Patch failed:', err);
    return sendError(res, 500, 'internal_error');
  } finally {
    client?.release();
  }
});

enquiriesRouter.delete('/:enquiryId', requireStaff, requireOwner, async (req, res) => {
  const enquiryId = Array.isArray(req.params.enquiryId) ? req.params.enquiryId[0] : req.params.enquiryId;
  if (!UUID_REGEX.test(enquiryId)) {
    return sendError(res, 404, 'not_found');
  }

  try {
    const deleted = await pool.query('DELETE FROM enquiries WHERE id = $1', [enquiryId]);
    if (deleted.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    return res.status(204).send();
  } catch (err) {
    console.error('[enquiries] Delete failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});
