import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { GUARANTEE_MONTHS, SWITCH_EMAIL } from '../src/config/switch-offer.ts';
import { INBOUND_LINK_GRACE, inboundGraceUntil } from '../scripts/inbound-link-grace.mjs';

// /switch/ (4 Dec 2026): "we move you across for free, and a money-back guarantee".
// Comment lines are dropped: the page header lists the facts and rules it was checked against.
const page = fs.readFileSync('src/pages/switch/index.astro', 'utf8')
  .split('\n').filter((l) => !/^\s*\/\//.test(l)).join('\n');

test('the guarantee length comes from config, never a hard-coded number of months', () => {
  assert.equal(GUARANTEE_MONTHS, 6);
  assert.doesNotMatch(page, /\b\d+[- ]months?\b/i, 'use GUARANTEE_MONTHS, not a literal');
  assert.match(page, /GUARANTEE_MONTHS as M/);
});

test('the guarantee terms say who, how to claim, what is refunded and when it starts', () => {
  assert.match(page, /Who it covers/);
  assert.match(page, /How to claim:.*reply to any email from us, or use the Help panel/);
  assert.match(page, /What is refunded:.*every monthly plan payment/);
  assert.match(page, /within \$\{M\} months of your first payment/);
});

test('the page does not contradict the price or the free period', () => {
  assert.match(page, /free until 31 March 2027/i);
  assert.match(page, /£\{P\.solo\.price\}/);
  assert.doesNotMatch(page, /£\d/, 'prices come from PRICING in src/config/offer.ts');
});

test('the done-for-you offer only promises lessons and payment history from Total Drive and MyDriveTime exports', () => {
  // driveschoolpro: a spreadsheet, CSV or photo gives pupils only; lessons/hours/payments come from the two adapters.
  assert.match(page, /Any other list[\s\S]*?get: 'your pupils, with their contact details/);
  assert.match(page, /You add booked lessons in the diary yourself/);
  assert.equal(SWITCH_EMAIL, 'info@driveschoolpro.com'); // the app's SUPPORT_MAILTO_ADDRESS
  assert.match(page, /\{SWITCH_EMAIL\}/);
  // Never claim what the importer can't do (src/pages/features/pupil-import.astro header).
  assert.doesNotMatch(page, /\bundo button\b|Excel file|payments are imported|applied automatically/i);
});

test('competitors are named only in the links to their switch pages', () => {
  const visible = page
    .replace(/appLink\('\/switch\/(total-drive|mydrivetime)\/', 'Switching from (Total Drive|MyDriveTime)'\)/g, '')
    .replace(/<a href="\/switch\/(total-drive|mydrivetime)\/"[^>]*>Switching from (Total Drive|MyDriveTime) &rarr;<\/a>/g, '');
  assert.deepEqual(visible.match(/Total Drive|MyDriveTime/g) ?? [], []);
  assert.doesNotMatch(page, /cheaper than|better than|unlike /i);
});

test('exactly one sign-up call to action, using the shared tagged signup link', () => {
  const ctas = page.match(/OFFER\.ctaPrimary\.href/g) ?? [];
  assert.equal(ctas.length, 1);
  assert.doesNotMatch(page, /app\.driveschoolpro\.com\/signup/, 'use OFFER.ctaPrimary.href so SignupAttribution tags it');
});

test('no existing page was edited on this branch (one change per page per 4 weeks, John 2 Dec 2026)', (t) => {
  let changed: string[];
  try {
    const base = execFileSync('git', ['merge-base', 'HEAD', 'origin/main'], { encoding: 'utf8' }).trim();
    changed = execFileSync('git', ['diff', '--name-only', '--diff-filter=M', base], { encoding: 'utf8' })
      .split('\n').filter(Boolean);
  } catch {
    t.skip('no origin/main to compare against');
    return;
  }
  // Legal pages are not covered by the rule. The Terms carry the guarantee as clause 5.8.
  const legal = ['terms', 'pupil-terms', 'privacy-policy', 'data-processing-terms', 'subprocessors'].map((n) => `src/pages/${n}.astro`);
  const pages = changed.filter((f) => /^src\/(pages|layouts|components|content)\//.test(f) && !legal.includes(f));
  assert.deepEqual(pages, [], 'existing pages, layouts or shared components changed');
});

test('inbound-link grace applies up to and including its date, then the normal rule returns', () => {
  const grace = { '/new/': '2027-01-10' };
  assert.equal(inboundGraceUntil('/new/', '2026-12-04', grace), '2027-01-10');
  assert.equal(inboundGraceUntil('/new/', '2027-01-10', grace), '2027-01-10');
  assert.equal(inboundGraceUntil('/new/', '2027-01-11', grace), null);
  assert.equal(inboundGraceUntil('/other/', '2026-12-04', grace), null);
  assert.equal(inboundGraceUntil('/bad/', '2026-12-04', { '/bad/': 'soon' }), null);
});

test('an inbound-link grace is short: only the listed new pages may have one, and each ends by January 2027', () => {
  // Delete the /switch/ entry once /pricing/ and the two switch pages link to it (PR "Lined up for later").
  // Delete the /tools/pass-card/ entry once two existing pages link to it (#175 body, "Links lined up for later").
  // Delete the /for-trainers/ entry once two existing pages link to it (PR "Lined up for later").
  const allowed = ['/switch/', '/tools/pass-card/', '/for-trainers/'];
  for (const [path, until] of Object.entries(INBOUND_LINK_GRACE)) {
    assert.ok(allowed.includes(path), `${path} is not allowed an inbound-link grace`);
    assert.ok(until <= '2027-01-31', `${path} grace runs too long (${until})`);
  }
});
