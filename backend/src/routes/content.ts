import { Router } from 'express';
import { pool } from '../db/pool.js';
import { requireOwner, requireStaff } from '../middleware/auth.js';
import { sendError, zodToFieldErrors } from '../utils/errors.js';
import {
  createProfileEntrySchema,
  patchProfileEntrySchema,
  patchServiceSchema,
  patchSiteSettingsSchema,
  PROFILE_SECTIONS,
  SERVICE_TYPES,
  PROFILE_SECTIONS_SET,
  SERVICE_TYPES_SET,
  ProfileSection,
  ServiceType,
} from '../validation/schemas.js';

export const contentRouter = Router();

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function serializeSiteSettings(row: Record<string, any>) {
  return {
    businessName: row.business_name,
    tagline: row.tagline,
    contactPhone: row.contact_phone,
    contactEmail: row.contact_email,
    serviceAreaText: row.service_area_text,
    pageContent: row.page_content,
    businessHours: row.business_hours,
    socialLinks: {
      facebook: row.facebook_url,
      google: row.google_business_url,
      linkedin: row.linkedin_url,
    },
    seo: {
      metaTitle: row.seo_meta_title,
      metaDescription: row.seo_meta_description,
    },
    version: row.version,
    updatedAt: new Date(row.updated_at).toISOString(),
  };
}

function serializeProfileEntry(row: Record<string, any>) {
  return {
    id: row.id,
    section: row.section,
    title: row.title,
    organisation: row.organisation,
    year: row.year,
    summary: row.summary,
    sortOrder: row.sort_order,
    version: row.version,
  };
}

function serializeService(row: Record<string, any>) {
  return {
    serviceType: row.service_type,
    displayName: row.display_name,
    description: row.description,
    startingPriceCadCents: row.starting_price_cad_cents,
    documentExamples: row.document_examples,
    isVisible: row.is_visible,
    version: row.version,
  };
}

// ---------- SITE SETTINGS ----------

contentRouter.get('/site-settings', async (_req, res) => {
  try {
    const result = await pool.query('SELECT * FROM site_settings WHERE id = 1');
    if (result.rowCount === 0) {
      return sendError(res, 404, 'not_found', { message: 'Site settings not initialized.' });
    }
    return res.status(200).json(serializeSiteSettings(result.rows[0]));
  } catch (err) {
    console.error('[content] GET site-settings failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

contentRouter.patch('/site-settings', requireStaff, requireOwner, async (req, res) => {
  const parsed = patchSiteSettingsSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', { fields: zodToFieldErrors(parsed.error) });
  }

  const d = parsed.data;
  try {
    const currentRes = await pool.query('SELECT * FROM site_settings WHERE id = 1');
    if (currentRes.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    const cur = currentRes.rows[0];
    if (cur.version !== d.version) {
      return sendError(res, 409, 'version_conflict', {
        message: 'Site settings were updated elsewhere. Reload and try again.',
      });
    }

    const updated = await pool.query(
      `UPDATE site_settings
       SET business_name = $1,
           tagline = $2,
           contact_phone = $3,
           contact_email = $4,
           service_area_text = $5,
           business_hours = $6::jsonb,
           facebook_url = $7,
           google_business_url = $8,
           linkedin_url = $9,
           seo_meta_title = $10,
           seo_meta_description = $11,
           page_content = $13::jsonb,
           version = version + 1,
           updated_at = NOW()
       WHERE id = 1 AND version = $12
       RETURNING *`,
      [
        d.businessName ?? cur.business_name,
        d.tagline !== undefined ? d.tagline : cur.tagline,
        d.contactPhone ?? cur.contact_phone,
        d.contactEmail ?? cur.contact_email,
        d.serviceAreaText !== undefined ? d.serviceAreaText : cur.service_area_text,
        JSON.stringify(d.businessHours !== undefined ? d.businessHours : cur.business_hours),
        d.socialLinks?.facebook !== undefined ? d.socialLinks.facebook : cur.facebook_url,
        d.socialLinks?.google !== undefined ? d.socialLinks.google : cur.google_business_url,
        d.socialLinks?.linkedin !== undefined ? d.socialLinks.linkedin : cur.linkedin_url,
        d.seo?.metaTitle !== undefined ? d.seo.metaTitle : cur.seo_meta_title,
        d.seo?.metaDescription !== undefined ? d.seo.metaDescription : cur.seo_meta_description,
        d.version,
        JSON.stringify(d.pageContent ?? cur.page_content),
      ]
    );

    if (updated.rowCount === 0) {
      return sendError(res, 409, 'version_conflict');
    }
    return res.status(200).json(serializeSiteSettings(updated.rows[0]));
  } catch (err) {
    console.error('[content] PATCH site-settings failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// ---------- PROFILE ENTRIES ----------

contentRouter.get('/profile', async (_req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM profile_entries ORDER BY sort_order ASC, year DESC NULLS LAST, title ASC'
    );
    const grouped: Record<string, ReturnType<typeof serializeProfileEntry>[]> = {
      education: [],
      certifications: [],
      projects: [],
      volunteering: [],
    };
    for (const row of result.rows) {
      const entry = serializeProfileEntry(row);
      if (grouped[entry.section]) {
        grouped[entry.section].push(entry);
      }
    }
    return res.status(200).json(grouped);
  } catch (err) {
    console.error('[content] GET profile failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

contentRouter.post('/profile/:section', requireStaff, requireOwner, async (req, res) => {
  const section = Array.isArray(req.params.section) ? req.params.section[0] : req.params.section;
  if (!PROFILE_SECTIONS_SET.has(section as ProfileSection)) {
    return sendError(res, 404, 'not_found', { message: 'Unknown profile section.' });
  }

  const parsed = createProfileEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', { fields: zodToFieldErrors(parsed.error) });
  }

  const d = parsed.data;
  try {
    const inserted = await pool.query(
      `INSERT INTO profile_entries (section, title, organisation, year, summary, sort_order)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [section, d.title, d.organisation ?? null, d.year ?? null, d.summary ?? null, d.sortOrder ?? 0]
    );
    return res.status(201).json(serializeProfileEntry(inserted.rows[0]));
  } catch (err) {
    console.error('[content] POST profile failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

contentRouter.patch('/profile/:section/:entryId', requireStaff, requireOwner, async (req, res) => {
  const section = Array.isArray(req.params.section) ? req.params.section[0] : req.params.section;
  const entryId = Array.isArray(req.params.entryId) ? req.params.entryId[0] : req.params.entryId;
  if (!PROFILE_SECTIONS_SET.has(section as ProfileSection) || !UUID_REGEX.test(entryId)) {
    return sendError(res, 404, 'not_found');
  }

  const parsed = patchProfileEntrySchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', { fields: zodToFieldErrors(parsed.error) });
  }

  const d = parsed.data;
  try {
    const curRes = await pool.query(
      'SELECT * FROM profile_entries WHERE id = $1 AND section = $2',
      [entryId, section]
    );
    if (curRes.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    const cur = curRes.rows[0];
    if (cur.version !== d.version) {
      return sendError(res, 409, 'version_conflict');
    }

    const updated = await pool.query(
      `UPDATE profile_entries
       SET title = $1,
           organisation = $2,
           year = $3,
           summary = $4,
           sort_order = $5,
           version = version + 1
       WHERE id = $6 AND section = $7 AND version = $8
       RETURNING *`,
      [
        d.title ?? cur.title,
        d.organisation !== undefined ? d.organisation : cur.organisation,
        d.year !== undefined ? d.year : cur.year,
        d.summary !== undefined ? d.summary : cur.summary,
        d.sortOrder !== undefined ? d.sortOrder : cur.sort_order,
        entryId,
        section,
        d.version,
      ]
    );
    if (updated.rowCount === 0) {
      return sendError(res, 409, 'version_conflict');
    }
    return res.status(200).json(serializeProfileEntry(updated.rows[0]));
  } catch (err) {
    console.error('[content] PATCH profile failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

contentRouter.delete('/profile/:section/:entryId', requireStaff, requireOwner, async (req, res) => {
  const section = Array.isArray(req.params.section) ? req.params.section[0] : req.params.section;
  const entryId = Array.isArray(req.params.entryId) ? req.params.entryId[0] : req.params.entryId;
  if (!PROFILE_SECTIONS_SET.has(section as ProfileSection) || !UUID_REGEX.test(entryId)) {
    return sendError(res, 404, 'not_found');
  }

  try {
    const deleted = await pool.query(
      'DELETE FROM profile_entries WHERE id = $1 AND section = $2',
      [entryId, section]
    );
    if (deleted.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    return res.status(204).send();
  } catch (err) {
    console.error('[content] DELETE profile failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

// ---------- SERVICES ----------

contentRouter.get('/services', (req, res, next) => req.query.includeHidden === 'true'
  ? requireStaff(req, res, () => requireOwner(req, res, next)) : next(), async (req, res) => {
  const includeHidden = req.query.includeHidden === 'true';
  try {
    const query = includeHidden
      ? 'SELECT * FROM services ORDER BY service_type ASC'
      : 'SELECT * FROM services WHERE is_visible = TRUE ORDER BY service_type ASC';
    const result = await pool.query(query);
    return res.status(200).json({ items: result.rows.map(serializeService) });
  } catch (err) {
    console.error('[content] GET services failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});

contentRouter.patch('/services/:serviceType', requireStaff, requireOwner, async (req, res) => {
  const serviceType = Array.isArray(req.params.serviceType) ? req.params.serviceType[0] : req.params.serviceType;
  if (!SERVICE_TYPES_SET.has(serviceType as ServiceType)) {
    return sendError(res, 404, 'not_found');
  }

  const parsed = patchServiceSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, 422, 'validation_error', { fields: zodToFieldErrors(parsed.error) });
  }

  const d = parsed.data;
  try {
    const curRes = await pool.query('SELECT * FROM services WHERE service_type = $1', [
      serviceType,
    ]);
    if (curRes.rowCount === 0) {
      return sendError(res, 404, 'not_found');
    }
    const cur = curRes.rows[0];
    if (cur.version !== d.version) {
      return sendError(res, 409, 'version_conflict');
    }

    const updated = await pool.query(
      `UPDATE services
       SET display_name = $1,
           description = $2,
           starting_price_cad_cents = $3,
           document_examples = $4,
           is_visible = $5,
           version = version + 1
       WHERE service_type = $6 AND version = $7
       RETURNING *`,
      [
        d.displayName ?? cur.display_name,
        d.description !== undefined ? d.description : cur.description,
        d.startingPriceCadCents !== undefined ? d.startingPriceCadCents : cur.starting_price_cad_cents,
        d.documentExamples !== undefined ? d.documentExamples : cur.document_examples,
        d.isVisible !== undefined ? d.isVisible : cur.is_visible,
        serviceType,
        d.version,
      ]
    );
    if (updated.rowCount === 0) {
      return sendError(res, 409, 'version_conflict');
    }
    return res.status(200).json(serializeService(updated.rows[0]));
  } catch (err) {
    console.error('[content] PATCH service failed:', err);
    return sendError(res, 500, 'internal_error');
  }
});
