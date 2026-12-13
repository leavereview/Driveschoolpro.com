import { test } from 'node:test';
import assert from 'node:assert/strict';
import { trainerSlug, trainerLink, joiningLine, SLUG_MAX_LENGTH } from '../src/utils/trainer-link.ts';

test('trainerSlug lowercases and joins words with hyphens', () => {
  assert.equal(trainerSlug('Pass First Time Training'), 'pass-first-time-training');
  assert.equal(trainerSlug('  Spaced   Out  '), 'spaced-out');
});

test('trainerSlug drops apostrophes and turns other symbols into one hyphen', () => {
  assert.equal(trainerSlug("Dave's Driving School"), 'daves-driving-school');
  assert.equal(trainerSlug('Dave’s Driving'), 'daves-driving');
  assert.equal(trainerSlug('Smith & Jones Ltd.'), 'smith-jones-ltd');
  assert.equal(trainerSlug('A/B--C'), 'a-b-c');
});

test('trainerSlug folds accents and keeps digits', () => {
  assert.equal(trainerSlug('Café 24'), 'cafe-24');
});

test('trainerSlug is empty for empty or symbol-only input', () => {
  assert.equal(trainerSlug(''), '');
  assert.equal(trainerSlug('   '), '');
  assert.equal(trainerSlug('&&& !!!'), '');
});

test('trainerSlug is capped and never ends in a hyphen', () => {
  const long = trainerSlug('The Very Long Named Driving Instructor Training Academy Of Hampshire');
  assert.ok(long.length <= SLUG_MAX_LENGTH);
  assert.ok(!long.endsWith('-'));
  assert.equal(trainerSlug('a'.repeat(39) + ' bbb'), 'a'.repeat(39));
});

test('trainerLink has the form the app reads', () => {
  assert.equal(trainerLink('daves-driving'), 'https://app.driveschoolpro.com/signup?trainee=1&utm_source=daves-driving&utm_medium=trainer');
  assert.equal(trainerLink(''), '');
});

test('joiningLine contains the link', () => {
  const link = trainerLink('x');
  assert.ok(joiningLine(link).endsWith(`for free: ${link}`));
});
