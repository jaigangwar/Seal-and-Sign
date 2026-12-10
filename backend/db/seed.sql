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
  'Commissioner for Oaths & Health & Safety Consultant in Edmonton & the Greater Edmonton Area',
  '780-918-8863',
  'best.consulting@outlook.com',
  'Edmonton, Mill Woods, Sherwood Park, St. Albert, Leduc, Nisku, Spruce Grove, Stony Plain & Fort Saskatchewan',
  '{
    "monday": "4:00 PM – 10:00 PM, by appointment",
    "tuesday": "4:00 PM – 10:00 PM, by appointment",
    "wednesday": "4:00 PM – 10:00 PM, by appointment",
    "thursday": "4:00 PM – 10:00 PM, by appointment",
    "friday": "4:00 PM – 10:00 PM, by appointment",
    "saturday": "4:00 PM – 10:00 PM, by appointment",
    "sunday": "4:00 PM – 10:00 PM, by appointment"
  }'::jsonb,
  NULL,
  'https://share.google/1kTCw4BTJwhtQhWJA',
  'https://www.linkedin.com/in/prashant-sharma-crsp-ncso-css/',
  'Seal & Sign | Alberta Commissioner for Oaths & HSE',
  'Commissioner for Oaths in Greater Edmonton, 4 PM to 10 PM by appointment. Mobile visits and workplace health and safety consulting across Alberta.',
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
    FALSE,
    1
  ),
  (
    'printing_and_oath',
    'Document Printing + Commissioning',
    'Convenient combined service: print your prepared documents cleanly and complete your Alberta commissioning in one arranged appointment.',
    2500,
    'Printed & commissioned affidavits, declarations, travel letters, insurance & employment paperwork',
    FALSE,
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
