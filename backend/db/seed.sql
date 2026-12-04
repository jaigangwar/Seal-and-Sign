-- Initial seed data for Seal & Sign Web Portal (Idempotent)

INSERT INTO site_settings (
  id,
  business_name,
  tagline,
  contact_phone,
  contact_email,
  service_area_text,
  business_hours,
  facebook_url,
  google_business_url,
  linkedin_url,
  seo_meta_title,
  seo_meta_description,
  version
) VALUES (
  1,
  'Seal & Sign',
  'Oath Commissioning, Document Printing & Workplace HSE Consulting in Greater Edmonton',
  '780-918-8863',
  'best.consulting@outlook.com',
  'Greater Edmonton, Downtown, Windermere, Leduc & Sherwood Park',
  '{
    "monday": "By arrangement (Daytime & Evening)",
    "tuesday": "By arrangement (Daytime & Evening)",
    "wednesday": "By arrangement (Daytime & Evening)",
    "thursday": "By arrangement (Daytime & Evening)",
    "friday": "By arrangement (Daytime & Evening)",
    "saturday": "Weekend appointments by arrangement",
    "sunday": "Weekend appointments by arrangement"
  }'::jsonb,
  NULL,
  NULL,
  NULL,
  'Seal & Sign | Commissioner for Oaths & HSE Consulting Edmonton',
  'Alberta Commissioner for Oaths, document printing, and workplace HSE & COR/SECOR consulting across Greater Edmonton. Evenings & weekends by arrangement.',
  1
)
ON CONFLICT (id) DO NOTHING;

INSERT INTO services (service_type, display_name, description, starting_price_cad_cents, document_examples, is_visible, version)
VALUES
  (
    'oath',
    'Oath & Document Commissioning',
    'Formal administration of oaths, affirmations, affidavits, and statutory declarations by a Commissioner for Oaths in and for Alberta. Mobile visits across Greater Edmonton with evening and weekend appointments by arrangement.',
    2500,
    'Affidavits, Statutory Declarations, Travel Consent Letters, Legal Name Change Forms, Car Accident & Insurance Forms, Power of Attorney Declarations, Affidavit of Execution for Wills',
    TRUE,
    1
  ),
  (
    'printing',
    'Document Printing Services',
    'Clean, high-resolution document printing for personal, legal, and business paperwork prior to signing or submission across Greater Edmonton.',
    NULL,
    'Application packets, Legal forms, Affidavits, Declarations, Travel consent templates',
    TRUE,
    1
  ),
  (
    'printing_and_oath',
    'Document Printing + Commissioning',
    'Convenient combined service: print your prepared documents cleanly and complete your Alberta commissioning in one arranged appointment.',
    2500,
    'Printed & commissioned affidavits, declarations, travel letters, insurance & employment paperwork',
    TRUE,
    1
  ),
  (
    'hse',
    'Workplace HSE Consulting & COR/SECOR Readiness',
    'Practical health, safety, and environment consulting for Greater Edmonton employers — from building an Alberta OHS-compliant safety management system from scratch to preparing for COR or SECOR certification.',
    NULL,
    'Safety Management Systems (SMS), COR / SECOR Preparation, Alberta OHS Compliance, Hazard Assessments, Incident Investigation, WCB Claims & Return-to-Work',
    TRUE,
    1
  ),
  (
    'oath_and_hse',
    'Combined Document & HSE Support',
    'Coordinated commissioning and workplace safety advisory tailored for Alberta business owners, contractors, and operational leaders.',
    NULL,
    'Corporate statutory declarations, contractor safety onboarding packages, workplace HSE documentation',
    TRUE,
    1
  )
ON CONFLICT (service_type) DO NOTHING;

INSERT INTO profile_entries (id, section, title, organisation, year, summary, sort_order, version)
SELECT * FROM (VALUES
  (
    '11111111-1111-4111-8111-111111111101'::uuid,
    'education',
    'Bachelor''s Degree & Occupational Health and Safety Studies',
    'Post-Secondary Institution (Editable in Admin)',
    2020,
    'Academic foundation in workplace health, safety, and environmental risk management aligned with Alberta OHS legislation.',
    1,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111102'::uuid,
    'certifications',
    'Commissioner for Oaths in and for Alberta',
    'Government of Alberta — Ministry of Justice',
    2024,
    'Appointed to administer oaths and take affidavits, affirmations, and statutory declarations for use in Alberta.',
    1,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111103'::uuid,
    'certifications',
    'HSE Management & COR / SECOR System Preparation',
    'Alberta Workplace Safety Standards',
    2023,
    'Specialized guidance helping employers build compliant Safety Management Systems and prepare for Certifying Partner COR/SECOR audits.',
    2,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111104'::uuid,
    'projects',
    'Safety Management System Setup from Scratch',
    'Greater Edmonton Employers & Contractors',
    2025,
    'Designed end-to-end hazard assessments, inspection protocols, safe work procedures, and leadership alignment frameworks for growing Alberta teams.',
    1,
    1
  ),
  (
    '11111111-1111-4111-8111-111111111105'::uuid,
    'volunteering',
    'Student Mentorship & Guest Lecturing',
    'NAIT & Edmonton Safety Community',
    2025,
    'Active community mentor supporting emerging safety professionals through NAIT mentorship and practical guest lectures.',
    1,
    1
  )
) AS v(id, section, title, organisation, year, summary, sort_order, version)
WHERE NOT EXISTS (SELECT 1 FROM profile_entries LIMIT 1);
