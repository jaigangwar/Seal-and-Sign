-- Seal & Sign Web Portal - PostgreSQL Schema (PRD v1.0 Part 4)
-- Target: Neon PostgreSQL (Project mute-dawn-03480800)

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- 4.1 enquiries
CREATE TABLE IF NOT EXISTS enquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  service_type TEXT NOT NULL CHECK (
    service_type IN ('oath', 'hse', 'oath_and_hse', 'printing', 'printing_and_oath')
  ),
  contact_name TEXT NOT NULL CHECK (char_length(btrim(contact_name)) BETWEEN 2 AND 100),
  contact_email TEXT CHECK (contact_email IS NULL OR char_length(contact_email) <= 254),
  contact_phone TEXT CHECK (contact_phone IS NULL OR char_length(contact_phone) <= 25),
  service_area TEXT CHECK (service_area IS NULL OR char_length(service_area) <= 100),
  timing_preference TEXT CHECK (
    timing_preference IS NULL OR timing_preference IN (
      'weekday_daytime', 'evening', 'weekend', 'urgent_same_day'
    )
  ),
  message TEXT CHECK (
    message IS NULL OR char_length(btrim(message)) BETWEEN 10 AND 1500
  ),
  status TEXT NOT NULL DEFAULT 'received' CHECK (
    status IN ('received', 'contacted', 'confirmed', 'closed')
  ),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  scheduled_at TIMESTAMPTZ,
  meeting_location TEXT,
  agreed_fee_cad_cents INTEGER CHECK (
    agreed_fee_cad_cents IS NULL OR agreed_fee_cad_cents >= 0
  ),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT enquiries_contact_method_required CHECK (
    contact_email IS NOT NULL OR contact_phone IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS idx_enquiries_status_created
  ON enquiries (status, created_at DESC, id DESC);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_id
  ON enquiries (created_at DESC, id DESC);

-- 4.2 idempotency_keys
CREATE TABLE IF NOT EXISTS idempotency_keys (
  key TEXT PRIMARY KEY,
  request_hash TEXT NOT NULL,
  enquiry_id UUID NOT NULL REFERENCES enquiries(id) ON DELETE CASCADE,
  receipt JSONB NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.3 staff_users
CREATE TABLE IF NOT EXISTS staff_users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 100),
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL CHECK (role IN ('owner', 'staff')),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.4 staff_sessions
CREATE TABLE IF NOT EXISTS staff_sessions (
  id TEXT PRIMARY KEY,
  staff_id UUID NOT NULL REFERENCES staff_users(id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_staff_sessions_expires ON staff_sessions (expires_at);

-- 4.5 site_settings (single row)
CREATE TABLE IF NOT EXISTS site_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  business_name TEXT NOT NULL CHECK (char_length(btrim(business_name)) BETWEEN 2 AND 100),
  tagline TEXT CHECK (tagline IS NULL OR char_length(tagline) <= 160),
  contact_phone TEXT NOT NULL,
  contact_email TEXT NOT NULL,
  service_area_text TEXT,
  business_hours JSONB,
  facebook_url TEXT,
  google_business_url TEXT,
  linkedin_url TEXT,
  seo_meta_title TEXT CHECK (seo_meta_title IS NULL OR char_length(seo_meta_title) <= 60),
  seo_meta_description TEXT CHECK (seo_meta_description IS NULL OR char_length(seo_meta_description) <= 160),
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- 4.6 profile_entries
CREATE TABLE IF NOT EXISTS profile_entries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  section TEXT NOT NULL CHECK (
    section IN ('education', 'certifications', 'projects', 'volunteering')
  ),
  title TEXT NOT NULL CHECK (char_length(btrim(title)) BETWEEN 2 AND 160),
  organisation TEXT,
  year INTEGER CHECK (year IS NULL OR year BETWEEN 1950 AND 2100),
  summary TEXT CHECK (summary IS NULL OR char_length(summary) <= 500),
  sort_order INTEGER NOT NULL DEFAULT 0,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1)
);

CREATE INDEX IF NOT EXISTS idx_profile_section_sort
  ON profile_entries (section, sort_order ASC, year DESC NULLS LAST);

-- 4.7 services
CREATE TABLE IF NOT EXISTS services (
  service_type TEXT PRIMARY KEY CHECK (
    service_type IN ('oath', 'hse', 'oath_and_hse', 'printing', 'printing_and_oath')
  ),
  display_name TEXT NOT NULL CHECK (char_length(btrim(display_name)) BETWEEN 2 AND 80),
  description TEXT CHECK (description IS NULL OR char_length(description) <= 1000),
  starting_price_cad_cents INTEGER CHECK (
    starting_price_cad_cents IS NULL OR starting_price_cad_cents >= 0
  ),
  document_examples TEXT,
  is_visible BOOLEAN NOT NULL DEFAULT TRUE,
  version INTEGER NOT NULL DEFAULT 1 CHECK (version >= 1)
);

CREATE TABLE IF NOT EXISTS request_limits (bucket TEXT PRIMARY KEY, hits TIMESTAMPTZ[] NOT NULL, expires_at TIMESTAMPTZ NOT NULL);
CREATE INDEX IF NOT EXISTS idx_request_limits_expiry ON request_limits(expires_at);
CREATE TABLE IF NOT EXISTS enquiry_form_tokens (
  digest TEXT PRIMARY KEY,
  expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + interval '30 minutes'
);
CREATE INDEX IF NOT EXISTS idx_enquiry_form_tokens_expiry ON enquiry_form_tokens(expires_at);
CREATE TABLE IF NOT EXISTS portal_schema (version INTEGER PRIMARY KEY);
INSERT INTO portal_schema VALUES (3) ON CONFLICT DO NOTHING;

-- Add the supplied public profiles to existing installations once, preserving later staff edits.
WITH first_application AS (
  INSERT INTO portal_schema VALUES (4) ON CONFLICT DO NOTHING RETURNING version
)
UPDATE site_settings
SET google_business_url = COALESCE(google_business_url, 'https://share.google/1kTCw4BTJwhtQhWJA'),
    linkedin_url = COALESCE(linkedin_url, 'https://www.linkedin.com/in/prashant-sharma-crsp-ncso-css/'),
    version = version + 1,
    updated_at = NOW()
WHERE id = 1 AND (google_business_url IS NULL OR linkedin_url IS NULL)
  AND EXISTS (SELECT 1 FROM first_application);

-- Retire the printing offer without changing historical enquiries or their service codes.
WITH revision AS (
  INSERT INTO portal_schema VALUES (5) ON CONFLICT DO NOTHING RETURNING version
), retired_services AS (
  UPDATE services SET is_visible = FALSE, version = version + 1
  WHERE service_type IN ('printing', 'printing_and_oath') AND is_visible
    AND EXISTS (SELECT 1 FROM revision)
)
UPDATE site_settings
SET tagline = 'Commissioner for Oaths & Health & Safety Consultant in Edmonton & the Greater Edmonton Area',
    service_area_text = 'Edmonton, Mill Woods, Sherwood Park, St. Albert, Leduc, Nisku, Spruce Grove, Stony Plain & Fort Saskatchewan',
    business_hours = (SELECT jsonb_object_agg(day, '4:00 PM – 10:00 PM, by appointment'::text)
                      FROM unnest(ARRAY['monday','tuesday','wednesday','thursday','friday','saturday','sunday']) AS days(day)),
    seo_meta_description = 'Commissioner for Oaths in Greater Edmonton, 4 PM to 10 PM by appointment. Mobile visits and workplace health and safety consulting across Alberta.',
    version = version + 1,
    updated_at = NOW()
WHERE id = 1 AND EXISTS (SELECT 1 FROM revision);

ALTER TABLE site_settings ADD COLUMN IF NOT EXISTS page_content JSONB NOT NULL DEFAULT '{}';
INSERT INTO portal_schema VALUES (6) ON CONFLICT DO NOTHING;
