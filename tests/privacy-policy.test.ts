import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const src = fs.readFileSync('src/pages/privacy-policy.astro', 'utf8');
const section = (from: string, to: string) => src.slice(src.indexOf(from), src.indexOf(to));

test('does not state the registered-user ad exclusion as an accomplished fact', () => {
  // The exclusion depends on app-side ad consent + the GA4 "Registered" audience
  // being excluded in Google Ads; until both are live, a factual claim is false.
  assert.ok(!/We tell Google not to show these adverts/.test(src));
});

test('names Google Analytics and Google Ads among the recipients of personal data', () => {
  const recipients = section('id="sharing"', 'id="cookies"');
  assert.match(recipients, /Google Analytics and Google Ads/);
  assert.match(recipients, /href="\/subprocessors\/"/);
});

test('describes PostHog as consent-gated, EU-hosted and never on pupil or parent pages', () => {
  const cookies = section('id="cookies"', 'id="retention"');
  assert.match(cookies, /Accept All/);
  assert.match(cookies, /PostHog product analytics[^]*never on pupil or parent pages/);
  assert.match(cookies, /PostHog, which stores them in the EU/);
});

test('does not claim the cookie choice is shared between the website and the app (#119)', () => {
  // The app keeps its own localStorage key and never reads dsp_consent.
  assert.ok(!/shared between driveschoolpro\.com and app\.driveschoolpro\.com/.test(src));
  assert.ok(!/only answer the banner once/.test(src));
  assert.match(src, /each ask for your cookie choice and remember it separately/);
});

test('says the app can load Google Analytics on pupil and parent pages after Accept All (#119)', () => {
  const pupils = section('id="pupils-under-18"', 'id="ai"');
  assert.match(pupils, /Google Analytics[^]*including pupil and parent pages/);
});

test('makes no unverified AI-provider training promise', () => {
  assert.ok(!/not used to train AI models/.test(src));
  assert.ok(!/never used to train/.test(src));
});

test('shows the ICO registration reference from the public register, and no other', () => {
  // John Powell Ltd, registered 16 December 2026: https://ico.org.uk/ESDWebPages/Entry/ZC331513
  const refs = src.match(/\bZ[A-Z0-9]\d{6}\b/g) ?? [];
  assert.ok(refs.length >= 2, 'the reference is in section 1 and in the contact block');
  assert.deepEqual([...new Set(refs)], ['ZC331513']);
});

test('uses privacy@ as the single contact for this notice', () => {
  assert.ok(!/info@driveschoolpro\.com/.test(src));
  assert.match(src, /privacy@driveschoolpro\.com/);
});

test('says the visit entry page is kept only after Accept All, in session storage (#2113)', () => {
  const optional = section('<strong>Optional</strong>', 'Without cookies');
  assert.match(optional, /first page you opened on this visit[^]*session storage until you close the tab/);
  assert.match(optional, /advert or campaign tags in that page's address/, 'the stored entry also holds its UTMs (#220)');
});

test('describes a school\'s waiting list: staff-sent emails, no texts, the leave link and 12 months (app #2503)', () => {
  // Checked against the app: emails are sent only when staff press the button, never a text,
  // every email carries the leave link, and entries are deleted 365 days after last contact.
  const pupilData = section('id="pupil-data"', 'id="pupils-under-18"');
  assert.match(pupilData, /waiting list<\/strong> of people who have asked it for lessons/);
  assert.match(pupilData, /No account is made for someone on a waiting list/);
  const messages = section('id="messages"', 'id="sharing"');
  assert.match(messages, /none is sent automatically/);
  assert.match(messages, /DriveSchoolPro does not text people on a waiting list/);
  assert.match(messages, /"Take me off the list" link/);
  const retention = section('id="retention"', 'id="your-rights"');
  assert.match(retention, /waiting list is deleted 12 months after the school last contacted them/);
});
