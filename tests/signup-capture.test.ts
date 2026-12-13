import { test } from 'node:test';
import assert from 'node:assert/strict';
import { pickReferrerParams, pickTrackingParams, reconcilePlaceId } from '../src/utils/signup-capture.ts';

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
