import { z } from 'zod';

export const SERVICE_TYPES = ['oath', 'hse', 'oath_and_hse', 'printing', 'printing_and_oath'] as const;
export type ServiceType = (typeof SERVICE_TYPES)[number];
export const SERVICE_TYPES_SET = new Set(SERVICE_TYPES);

export const TIMING_PREFERENCES = ['weekday_daytime', 'evening', 'weekend', 'urgent_same_day'] as const;
export type TimingPreference = (typeof TIMING_PREFERENCES)[number];

export const ENQUIRY_STATUSES = ['received', 'contacted', 'confirmed', 'closed'] as const;
export type EnquiryStatus = (typeof ENQUIRY_STATUSES)[number];
export const ENQUIRY_STATUSES_SET = new Set(ENQUIRY_STATUSES);

export const PROFILE_SECTIONS = ['education', 'certifications', 'projects', 'volunteering'] as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[number];
export const PROFILE_SECTIONS_SET = new Set(PROFILE_SECTIONS);

const PHONE_REGEX = /^[0-9+\-().\s]+$/;

function countDigits(value: string): number {
  return (value.match(/\d/g) || []).length;
}

const optionalTrimmedString = (max: number) =>
  z.preprocess(
    (v) => (typeof v === 'string' && v.trim() === '' ? undefined : typeof v === 'string' ? v.trim() : v),
    z.string().max(max).optional()
  );

export const createEnquirySchema = z
  .object({
    serviceType: z.enum(SERVICE_TYPES, {
      error: 'Please choose a valid service.',
    }),
    contactName: z
      .string({ error: 'Please enter your name.' })
      .trim()
      .min(2, 'Name must be at least 2 characters.')
      .max(100, 'Name must be 100 characters or fewer.'),
    contactEmail: z.preprocess(
      (v) => (typeof v === 'string' && v.trim() === '' ? undefined : typeof v === 'string' ? v.trim() : v),
      z
        .string()
        .email('Please enter a valid email address.')
        .max(254, 'Email must be 254 characters or fewer.')
        .optional()
    ),
    contactPhone: z.preprocess(
      (v) => (typeof v === 'string' && v.trim() === '' ? undefined : typeof v === 'string' ? v.trim() : v),
      z
        .string()
        .max(25, 'Phone number must be 25 characters or fewer.')
        .regex(PHONE_REGEX, 'Phone number contains invalid characters.')
        .refine((v) => {
          const digits = countDigits(v);
          return digits >= 10 && digits <= 15;
        }, 'Phone number must contain 10 to 15 digits.')
        .optional()
    ),
    serviceArea: optionalTrimmedString(100),
    timingPreference: z.preprocess(
      (v) => (typeof v === 'string' && v.trim() === '' ? undefined : v),
      z.enum(TIMING_PREFERENCES).optional()
    ),
    message: z.preprocess(
      (v) => (typeof v === 'string' && v.trim() === '' ? undefined : typeof v === 'string' ? v.trim() : v),
      z
        .string()
        .min(10, 'Message must be at least 10 characters if provided.')
        .max(1500, 'Message must be 1500 characters or fewer.')
        .optional()
    ),
    formToken: z.string().max(128).optional(),
  })
  .superRefine((data, ctx) => {
    if (!data.contactEmail && !data.contactPhone) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactPhone'],
        message: 'Provide at least an email address or a phone number.',
      });
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['contactEmail'],
        message: 'Provide at least an email address or a phone number.',
      });
    }
  });

// ISO 8601 with explicit offset (e.g. 2026-11-26T18:00:00-07:00 or Z)
const ISO_OFFSET_REGEX =
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d{1,3})?)?(Z|[+-]\d{2}:\d{2})$/;

export function validTimestamp(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,6})?)?(?:Z|[+-](?:0\d|1[0-3]):[0-5]\d|[+-]14:00)$/.test(value)) return false;
  const day = value.slice(0, 10);
  const parsed = new Date(day + 'T00:00:00Z');
  return !day.startsWith('0000') && Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === day;
}

export const patchEnquirySchema = z
  .object({
    version: z.number().int().min(1),
    status: z.enum(ENQUIRY_STATUSES),
    scheduledAt: z
      .string()
      .regex(ISO_OFFSET_REGEX, 'scheduledAt must be an ISO 8601 date-time with an explicit timezone offset.')
      .refine(validTimestamp, 'Enter a real calendar date and valid time offset.')
      .optional(),
    meetingLocation: z.string().trim().min(1).max(250).optional(),
    agreedFeeCadCents: z.number().int().min(0).max(100_000_000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === 'confirmed') {
      if (!data.scheduledAt || Number.isNaN(Date.parse(data.scheduledAt))) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['scheduledAt'],
          message: 'Agreed appointment date & time is required when confirming.',
        });
      }
      if (!data.meetingLocation || data.meetingLocation.trim().length === 0) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['meetingLocation'],
          message: 'Agreed meeting location is required when confirming.',
        });
      }
      if (data.agreedFeeCadCents === undefined || data.agreedFeeCadCents === null) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['agreedFeeCadCents'],
          message: 'Agreed fee (in Canadian cents) is required when confirming.',
        });
      }
    }
  });

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required.'),
  password: z.string().min(1, 'Password is required.'),
});

const nullableHttpsUrl = z.preprocess(
  (v) => (typeof v === 'string' && v.trim() === '' ? null : v),
  z
    .string()
    .url('Must be a valid URL.')
    .refine((u) => u.startsWith('https://'), 'URL must start with https://')
    .nullable()
    .optional()
);

const mediaPath = z.string().trim().max(500).refine((value) => {
  if (!value) return true;
  if (/[\\\s\p{Cc}]/u.test(value)) return false;
  if (value.startsWith('/')) return !value.startsWith('//');
  if (!value.startsWith('https://')) return false;
  try {
    const url = new URL(value);
    return Boolean(url.hostname) && !url.username && !url.password;
  } catch {
    return false;
  }
}, 'Use a local media path or a valid HTTPS URL without credentials.');
const contentItem = z.object({ title: z.string().trim().min(1).max(150), body: z.string().trim().min(1).max(1200) });
const feedbackItem = z.object({
  author: z.string().trim().min(1).max(120), quote: z.string().trim().min(1).max(1200),
  category: z.enum(['mobile','evening-urgent','documents','clients','leaders','mentorship']),
  role: z.string().trim().max(150).optional(),
});
const pageContent = z.object({
  homeTitle: z.string().trim().max(180).optional(),
  homeIntro: z.string().trim().max(1200).optional(),
  documentTitle: z.string().trim().max(150).optional(),
  hseTitle: z.string().trim().max(150).optional(),
  personName: z.string().trim().max(150).optional(),
  personCredentials: z.string().trim().max(150).optional(),
  personRole: z.string().trim().max(150).optional(),
  biography: z.string().trim().max(1800).optional(),
  officeAddress: z.string().trim().max(160).optional(),
  officeHours: z.string().trim().max(160).optional(),
  logo: mediaPath.optional(), portrait: mediaPath.optional(), badge: mediaPath.optional(),
  officePhoto: mediaPath.optional(), coveragePhoto: mediaPath.optional(),
  documentImage: mediaPath.optional(), hseImage: mediaPath.optional(), corCertificate: mediaPath.optional(),
  bookingUrl: nullableHttpsUrl,
  reviews: z.array(feedbackItem).max(60).optional(),
  recommendations: z.array(feedbackItem).max(40).optional(),
  faqs: z.array(contentItem).max(20).optional(),
  homeSections: z.array(contentItem).max(12).optional(),
  documentSections: z.array(contentItem).max(12).optional(),
  hseSections: z.array(contentItem).max(12).optional(),
  hseOfferings: z.array(contentItem).max(20).optional(),
  aboutSections: z.array(contentItem).max(12).optional(),
});

export const patchSiteSettingsSchema = z.object({
  version: z.number().int().min(1),
  pageContent: pageContent.optional(),
  businessName: z.string().trim().min(2).max(100).optional(),
  tagline: z.string().trim().max(160).nullable().optional(),
  contactPhone: z.string().trim().max(25).regex(/^\+?[\d().\s-]+$/).refine(v => countDigits(v) >= 10 && countDigits(v) <= 15, 'Enter a phone number with 10 to 15 digits.').optional(),
  contactEmail: z.string().trim().email().max(254).optional(),
  serviceAreaText: z.string().trim().max(160).nullable().optional(),
  businessHours: z.record(z.string(), z.string()).nullable().optional(),
  socialLinks: z
    .object({
      facebook: nullableHttpsUrl,
      google: nullableHttpsUrl,
      linkedin: nullableHttpsUrl,
    })
    .optional(),
  seo: z
    .object({
      metaTitle: z.string().trim().max(60).nullable().optional(),
      metaDescription: z.string().trim().max(160).nullable().optional(),
    })
    .optional(),
});

export const createProfileEntrySchema = z.object({
  title: z.string().trim().min(2).max(160),
  organisation: z.string().trim().max(160).nullable().optional(),
  year: z.number().int().min(1950).max(2100).nullable().optional(),
  summary: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

export const patchProfileEntrySchema = z.object({
  version: z.number().int().min(1),
  title: z.string().trim().min(2).max(160).optional(),
  organisation: z.string().trim().max(160).nullable().optional(),
  year: z.number().int().min(1950).max(2100).nullable().optional(),
  summary: z.string().trim().max(500).nullable().optional(),
  sortOrder: z.number().int().min(0).max(1000).optional(),
});

export const patchServiceSchema = z.object({
  version: z.number().int().min(1),
  displayName: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().max(1000).nullable().optional(),
  startingPriceCadCents: z.number().int().min(0).max(100_000_000).nullable().optional(),
  documentExamples: z.string().trim().max(1000).nullable().optional(),
  isVisible: z.boolean().optional(),
});
