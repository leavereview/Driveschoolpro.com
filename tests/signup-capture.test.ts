import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ctaPosition, pickReferrerParams, pickTrackingParams, reconcilePlaceId } from '../src/utils/signup-capture.ts';

test('pickTrackingParams keeps only known ad/UTM params, in a fixed order', () => {
  const got = pickTrackingParams('?gclid=abc&foo=bar&utm_source=google&utm_campaign=autumn');
  assert.deepEqual(got, [
    ['utm_source', 'google'],
    ['utm_campaign', 'autumn'],
    ['gclid', 'abc'],
  ]);
});

test('pickTrackingParams drops blanks and caps values at 500 chars', () => {
  const got = pickTrackingParams(`?utm_source=%20%20&gbraid=${'x'.repeat(600)}`);
  assert.equal(got.length, 1);
  assert.equal(got[0][0], 'gbraid');
  assert.equal(got[0][1].length, 500);
});

test('pickTrackingParams on an empty query returns nothing', () => {
  assert.deepEqual(pickTrackingParams(''), []);
});

test('reconcilePlaceId keeps the id while the field still shows the picked name', () => {
  assert.equal(reconcilePlaceId('ChIJabc1234567', 'Eastleigh SoM', '  Eastleigh SoM '), 'ChIJabc1234567');
});

test('reconcilePlaceId drops the id once the name was edited', () => {
  assert.equal(reconcilePlaceId('ChIJabc1234567', 'Eastleigh SoM', 'Eastleigh SoM Ltd'), null);
});

test('reconcilePlaceId with nothing picked is null', () => {
  assert.equal(reconcilePlaceId(null, null, 'Anything'), null);
});

test('pickTrackingParams forwards Facebook and Microsoft click ids', () => {
  assert.deepEqual(pickTrackingParams('?fbclid=IwZX&msclkid=m1'), [
    ['msclkid', 'm1'],
    ['fbclid', 'IwZX'],
  ]);
});

test('pickReferrerParams passes an external referrer host and the page', () => {
  assert.deepEqual(pickReferrerParams('https://m.facebook.com/groups/123/', '/'), [
    ['dsp_ref', 'm.facebook.com'],
    ['dsp_page', '/'],
  ]);
});

test('pickReferrerParams ignores our own site and junk referrers', () => {
  assert.deepEqual(pickReferrerParams('https://driveschoolpro.com/pricing/', '/'), [['dsp_page', '/']]);
  assert.deepEqual(pickReferrerParams('https://app.driveschoolpro.com/x', '/'), [['dsp_page', '/']]);
  assert.deepEqual(pickReferrerParams('not a url', '/start/'), [['dsp_page', '/start/']]);
  assert.deepEqual(pickReferrerParams('', ''), []);
});

import { parseEntry, resolveEntry, withEntryParams } from '../src/utils/signup-capture.ts';

test('resolveEntry: the landing page from a search engine is the entry, with its referrer', () => {
  assert.deepEqual(resolveEntry(null, 'https://www.google.com/', '/driving-instructor-app/'), {
    page: '/driving-instructor-app/',
    ref: 'www.google.com',
  });
});

test('resolveEntry: a direct visit (no referrer) is the entry, without a referrer', () => {
  assert.deepEqual(resolveEntry(null, '', '/pricing/'), { page: '/pricing/' });
});

test('resolveEntry: arriving from our own site with nothing stored is unknown, not this page', () => {
  assert.equal(resolveEntry(null, 'https://driveschoolpro.com/blog/x/', '/pricing/'), null);
  assert.equal(resolveEntry(null, 'https://app.driveschoolpro.com/today', '/'), null);
});

test('resolveEntry: a stored entry wins over the current page', () => {
  const stored = { page: '/compare/goroadie/', ref: 'chatgpt.com' };
  assert.deepEqual(resolveEntry(stored, 'https://driveschoolpro.com/compare/goroadie/', '/pricing/'), stored);
});

test('parseEntry rejects malformed values', () => {
  assert.equal(parseEntry(null), null);
  assert.equal(parseEntry('not json'), null);
  assert.equal(parseEntry('{"page":""}'), null);
  assert.equal(parseEntry('{"page":7}'), null);
  assert.deepEqual(parseEntry('{"page":"/a/","ref":""}'), { page: '/a/' });
  assert.deepEqual(parseEntry('{"page":"/a/","ref":"bing.com"}'), { page: '/a/', ref: 'bing.com' });
});

test('withEntryParams adds dsp_entry, and the entry referrer only when the page has none', () => {
  const entry = { page: '/become-a-driving-instructor/', ref: 'www.google.com' };
  assert.deepEqual(withEntryParams([['dsp_page', '/pricing/']], entry), [
    ['dsp_page', '/pricing/'],
    ['dsp_entry', '/become-a-driving-instructor/'],
    ['dsp_ref', 'www.google.com'],
  ]);
  assert.deepEqual(withEntryParams([['dsp_ref', 'chatgpt.com'], ['dsp_page', '/']], entry), [
    ['dsp_ref', 'chatgpt.com'],
    ['dsp_page', '/'],
    ['dsp_entry', '/become-a-driving-instructor/'],
  ]);
  assert.deepEqual(withEntryParams([['dsp_page', '/']], null), [['dsp_page', '/']]);
});

test('resolveEntry keeps the landing page UTMs and click ids with the entry (#220)', () => {
  assert.deepEqual(resolveEntry(null, '', '/', '?utm_source=test&foo=1&gclid=g1'), {
    page: '/',
    tags: [
      ['utm_source', 'test'],
      ['gclid', 'g1'],
    ],
  });
  assert.deepEqual(resolveEntry(null, '', '/', '?foo=1'), { page: '/' });
});

test('parseEntry keeps only known, non-empty tags and caps them (#220)', () => {
  const raw = JSON.stringify({
    page: '/',
    tags: [['utm_source', 'test'], ['evil', 'x'], ['gclid', ''], ['fbclid', 'y'.repeat(600)], 'junk', [1, 2]],
  });
  const got = parseEntry(raw);
  assert.deepEqual(got?.tags?.map(([k]) => k), ['utm_source', 'fbclid']);
  assert.equal(got?.tags?.[1][1].length, 500);
  assert.deepEqual(parseEntry('{"page":"/","tags":"utm_source=x"}'), { page: '/' });
});

test('withEntryParams carries the landing tags to a later page with none of its own (#220)', () => {
  const entry = { page: '/', tags: [['utm_source', 'test'], ['gclid', 'g1']] as Array<[string, string]> };
  assert.deepEqual(withEntryParams([['dsp_page', '/features/']], entry), [
    ['dsp_page', '/features/'],
    ['utm_source', 'test'],
    ['gclid', 'g1'],
    ['dsp_entry', '/'],
  ]);
});

test('withEntryParams never mixes stored tags with this page\'s own campaign (#220)', () => {
  const entry = { page: '/', tags: [['utm_source', 'old'], ['gclid', 'g1']] as Array<[string, string]> };
  assert.deepEqual(withEntryParams([['fbclid', 'new'], ['dsp_page', '/pricing/']], entry), [
    ['fbclid', 'new'],
    ['dsp_page', '/pricing/'],
    ['dsp_entry', '/'],
  ]);
});

test('resolveEntry: a newer ad click from outside the site replaces the stored entry (#220)', () => {
  const stored = { page: '/', tags: [['gclid', 'G1']] as Array<[string, string]> };
  assert.deepEqual(resolveEntry(stored, 'https://www.google.com/', '/compare/x/', '?gclid=G2'), {
    page: '/compare/x/',
    ref: 'www.google.com',
    tags: [['gclid', 'G2']],
  });
  assert.deepEqual(resolveEntry(stored, '', '/pricing/', '?utm_source=fb'), { page: '/pricing/', tags: [['utm_source', 'fb']] });
  // tags on an internal link do not restart the visit
  assert.equal(resolveEntry(stored, 'https://driveschoolpro.com/', '/pricing/', '?utm_source=nav'), stored);
  assert.equal(resolveEntry(stored, 'https://driveschoolpro.com/', '/pricing/', ''), stored);
});

test('ctaPosition: an explicit data-cta wins over everything else', () => {
  assert.equal(ctaPosition({ dataCta: 'Pricing Solo', inNav: true, sectionId: 'hero-section' }), 'pricing-solo');
});

test('ctaPosition: nav, then section id, then section heading, footer, own id, body', () => {
  assert.equal(ctaPosition({ inNav: true, sectionId: 'x' }), 'nav');
  assert.equal(ctaPosition({ sectionId: 'hero-section', sectionHeading: 'Anything' }), 'hero-section');
  assert.equal(ctaPosition({ sectionId: '', sectionHeading: 'Free until 31 March 2027' }), 'free-until-31-march-2027');
  assert.equal(ctaPosition({ inFooter: true, elementId: 'x' }), 'footer');
  assert.equal(ctaPosition({ elementId: 'sticky-mobile-cta' }), 'sticky-mobile-cta');
  assert.equal(ctaPosition({}), 'body');
});

test('ctaPosition: long headings are cut to 40 characters with no trailing dash', () => {
  const got = ctaPosition({ sectionHeading: 'Coming from a paper diary, WhatsApp, or a spreadsheet?' });
  assert.ok(got.length <= 40);
  assert.match(got, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});
