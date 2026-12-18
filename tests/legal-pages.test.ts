import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { SUBPROCESSORS } from '../src/config/subprocessors.ts';

const LEGAL_FILES = [
  'src/pages/privacy-policy.astro',
  'src/pages/data-processing-terms.astro',
  'src/pages/subprocessors.astro',
  'src/pages/terms.astro',
  'src/config/subprocessors.ts',
  'src/config/legal.ts',
];
const read = (p: string) => fs.readFileSync(p, 'utf8');
const dpa = read('src/pages/data-processing-terms.astro');

test('no draft tags or markers remain in the legal pages (#119)', () => {
  for (const file of LEGAL_FILES) {
    const src = read(file);
    for (const marker of ['NOT YET TRUE', 'UNVERIFIED', 'DRAFT', '[DATE', 'Solicitor:', 'README']) {
      assert.ok(!src.includes(marker), `${file} contains "${marker}"`);
    }
  }
});

test('the sub-processor list includes every provider the #119 review found in use', () => {
  const names = SUBPROCESSORS.map((s) => s.name).join(' | ');
  for (const vendor of [
    'Vercel', 'Neon', 'Amazon Web Services', 'Stripe', 'Resend', 'Anthropic', 'Firebase',
    'Google Maps', 'Sentry', 'Upstash', 'Twilio', 'Imagin Studio', 'Slack',
    'PostHog', 'Mailchimp', 'Google Analytics', 'Formspree', 'Google Fonts', 'Metricool', 'Arcade',
  ]) {
    assert.ok(names.includes(vendor), `missing ${vendor}`);
  }
  // Decision 7: Twilio now, Meta only when WhatsApp goes live for pupils.
  assert.ok(!/Meta/.test(names));
});

test('AWS backups and Twilio sit with the providers that can receive pupil data', () => {
  const pupil = SUBPROCESSORS.filter((s) => s.section === 'pupil').map((s) => s.name);
  assert.ok(pupil.includes('Amazon Web Services'));
  assert.ok(pupil.includes('Twilio'));
  // Freshdesk was closed on 14 Dec 2026 (app #2429 decommissioned it on 29 Nov).
  assert.ok(!SUBPROCESSORS.some((s) => s.name.startsWith('Freshworks')));
});

test('the list makes no AI-training promise about providers', () => {
  for (const s of SUBPROCESSORS) assert.ok(!/train/i.test(`${s.purpose} ${s.data ?? ''}`), s.name);
});

test('the Data Processing Terms keep the approved promises', () => {
  assert.match(dpa, /at least <strong>30 days<\/strong> before we add or replace a sub-processor/);
  assert.match(dpa, /in an emergency/);
  assert.match(dpa, /within 48 hours<\/strong> after we become aware/);
  assert.match(dpa, /within <strong>5 working days<\/strong>/);
  assert.match(dpa, /one audit a year on 30 days' notice/);
});

test('the Terms Schedule points at /data-processing-terms/ and keeps the #data-processing anchor', () => {
  const terms = read('src/pages/terms.astro');
  assert.match(terms, /<h2 id="data-processing">/);
  assert.match(terms, /href="\/data-processing-terms\/"/);
});

test('the footers link the Data Processing Terms and offer Cookie settings', () => {
  const footer = read('src/components/Footer.astro');
  assert.match(footer, /href: '\/data-processing-terms\/'/);
  assert.match(footer, /data-cookie-settings/);
  assert.match(read('src/layouts/LandingLayout.astro'), /data-cookie-settings/);
  assert.match(read('src/components/CookieConsent.astro'), /\[data-cookie-settings\]/);
});

test('the privacy notice and the Twilio entry describe pupil texts as the app sends them', () => {
  const privacy = read('src/pages/privacy-policy.astro');
  // The app (driveschoolpro src/lib/services/sms/pupil-sms-rules.ts) sends a day-before reminder and a
  // short-notice cancellation, one part, never a pickup address, always with the opt-out.
  assert.ok(!privacy.includes('Text reminders to pupils are not available'));
  assert.match(privacy, /never holds a pickup address or any advertising/);
  assert.match(privacy, /Reply STOP to opt out/);
  assert.match(privacy, /can switch the texts off in its settings/);
  assert.match(privacy, /Last updated: \{PRIVACY_UPDATED\}/);
  const twilio = SUBPROCESSORS.find((s) => s.name === 'Twilio');
  assert.ok(twilio && !/not available/.test(twilio.purpose));
  assert.match(twilio!.purpose, /pupil texts switched on/);
  assert.match(twilio!.data ?? '', /never a pickup address/);
  // LEGAL_UPDATED is the account cut-off in the Data Processing Terms: a privacy-only change must not move it.
  assert.match(read('src/config/legal.ts'), /LEGAL_UPDATED = '24 November 2026'/);
});

test('our own email sits with the pupil-data providers: Apple until the switch, Zoho Mail (EU) from it', () => {
  // The support, privacy and info mailboxes can hold pupil details a person types into an email, so the
  // Data Processing Terms (6.2) need 30 days' notice of Zoho. iCloud Mail was in use and missing from the list.
  const pupil = SUBPROCESSORS.filter((s) => s.section === 'pupil');
  const apple = pupil.find((s) => s.name.startsWith('Apple (iCloud Mail)'));
  const zoho = pupil.find((s) => s.name.startsWith('Zoho Mail'));
  assert.ok(apple && zoho);
  assert.match(apple.name, /until 19 January 2027/);
  assert.match(zoho.name, /from 20 January 2027/);
  assert.match(zoho.where, /Amsterdam/);
  assert.match(zoho.transfer ?? '', /India/);
  const privacy = read('src/pages/privacy-policy.astro');
  const sharing = privacy.slice(privacy.indexOf('id="sharing"'), privacy.indexOf('id="cookies"'));
  assert.match(sharing, /Apple iCloud Mail until 19 January 2027, Zoho Mail from 20 January 2027/);
});

test('the privacy notice says the sign-up page count holds no identifier', () => {
  const privacy = read('src/pages/privacy-policy.astro');
  // The app (driveschoolpro #2630, src/lib/analytics/signup-form-server.ts) sends signup_form_viewed with a
  // fixed distinct_id, no properties and GeoIP off. If the event gains a property, change this sentence first.
  assert.match(privacy, /count each time the sign-up page at app\.driveschoolpro\.com is opened/);
  assert.match(privacy, /no identifier of any kind: no cookie, no IP address, no account/);
  // The paragraph on account-level events says "each event is linked to your school": the count is not one of them.
  assert.match(privacy, /is not one of these events: it is not linked to a school or to a person/);
});
