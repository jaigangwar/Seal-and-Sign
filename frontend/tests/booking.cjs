const assert = require('node:assert/strict');
const test = require('node:test');
const fs = require('node:fs');
const ts = require('typescript');
const source = fs.readFileSync(require.resolve('../src/lib/format.ts'), 'utf8');
const js = ts.transpileModule(source, {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const helpers = {};
new Function('exports', js)(helpers);

test('Edmonton appointment time round-trips across both clock changes', () => {
  assert.equal(helpers.edmontonAppointmentInstant('2026-03-08T07:30'),'2026-03-08T13:30:00.000Z');
  assert.equal(helpers.edmontonAppointmentInstant('2026-03-08T02:30'),null);
  assert.equal(helpers.edmontonAppointmentInstant('2026-11-01T01:30'),null);
  assert.equal(helpers.edmontonAppointmentInstant('2026-11-01T08:30'),'2026-11-01T15:30:00.000Z');
});
test('optional and zero prices are distinct', () => {
  assert.equal(helpers.formatCadFromCents(null),null);
  assert.equal(helpers.formatCadFromCents(0),'CAD $0');
  assert.equal(helpers.formatCadFromCents(2550),'CAD $25.50');
});

const siteMetadataSource = fs.readFileSync(require.resolve('../src/lib/siteMetadata.ts'), 'utf8');
const siteMetadataJs = ts.transpileModule(siteMetadataSource, {compilerOptions:{module:ts.ModuleKind.CommonJS}}).outputText;
const siteMetadata = {};
new Function('exports', siteMetadataJs)(siteMetadata);

test('site metadata uses one configured canonical origin and rejects paths', () => {
  const original = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    assert.equal(siteMetadata.getSiteUrl(),'https://sealsignoaths.ca');
    process.env.NEXT_PUBLIC_SITE_URL = 'https://example.ca/';
    assert.equal(siteMetadata.getSiteUrl(),'https://example.ca');
    process.env.NEXT_PUBLIC_SITE_URL = 'https://example.ca/path';
    assert.throws(() => siteMetadata.getSiteUrl(), /absolute HTTP or HTTPS origin/);
  } finally {
    if (original === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = original;
  }
});
