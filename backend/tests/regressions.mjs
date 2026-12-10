import assert from 'node:assert/strict';
import test from 'node:test';
import { patchEnquirySchema, patchSiteSettingsSchema, validTimestamp } from '../dist/validation/schemas.js';
import { hashPassword, verifyPassword, sessionDigest, hashRequestPayload } from '../dist/utils/crypto.js';

test('appointment dates preserve leap days, offsets and microsecond cursors', () => {
  for (const value of ['2028-02-29T08:00:00-07:00', '2026-03-08T13:30:00.123456Z']) assert.ok(validTimestamp(value));
  for (const value of ['2027-02-30T08:00:00Z','2028-04-31T09:00:00Z','2027-01-01T24:00:00Z','2027-01-01T10:00:00+14:30']) assert.equal(validTimestamp(value), false);
});
test('confirmation requires explicit terms and accepts a zero fee', () => {
  const terms = { version: 1, status: 'confirmed', scheduledAt: '2026-03-08T13:30:00Z', meetingLocation: 'Office', agreedFeeCadCents: 0 };
  assert.ok(patchEnquirySchema.safeParse(terms).success);
  for (const field of ['scheduledAt','meetingLocation','agreedFeeCadCents']) assert.equal(patchEnquirySchema.safeParse({...terms,[field]:undefined}).success,false);
});
test('published phone numbers have dialable digits', () => {
  for (const value of ['letters', '1234', '123+5678901']) assert.equal(patchSiteSettingsSchema.safeParse({version:1,contactPhone:value}).success,false);
  assert.ok(patchSiteSettingsSchema.safeParse({version:1,contactPhone:'+1 (780) 555-0191'}).success);
});
test('password hashes remain compatible and sessions use digests', async () => {
  const hash = hashPassword('local-test-password');
  assert.ok(await verifyPassword('local-test-password',hash));
  assert.equal(await verifyPassword('different',hash),false);
  assert.equal(sessionDigest('example').length,64);
  assert.equal(hashRequestPayload({ b: 1, a: 2 }),hashRequestPayload({ a: 2, b: 1 }));
});

test('editable media accepts local paths and valid HTTPS URLs', () => {
  const accepts = logo => patchSiteSettingsSchema.safeParse({ version: 1, pageContent: { logo } }).success;
  for (const value of ['', '/office%20photo.jpg', 'https://example.org/photo.jpg']) assert.ok(accepts(value));
  for (const value of ['https://[', '//example.org/image', 'https://user@example.org/logo']) assert.equal(accepts(value), false);
});
