import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addMonths, calculateDeadlines, parseDate, daysBetween } from '../src/utils/adi-deadlines.ts';

test('parseDate rejects impossible dates', () => {
  assert.equal(parseDate('2026-02-30'), null);
  assert.equal(parseDate('2026-13-01'), null);
  assert.equal(parseDate('3/12/2026'), null);
  assert.notEqual(parseDate('2028-02-29'), null);
});

test('addMonths keeps the day, or falls back to the end of a short month', () => {
  assert.equal(addMonths('2026-03-15', 24), '2028-03-15');
  assert.equal(addMonths('2028-02-29', 24), '2030-02-28');
  assert.equal(addMonths('2026-08-31', 6), '2027-02-28');
  assert.equal(addMonths('2026-12-31', 1), '2027-01-31');
});

test('days count across a clock change without drifting', () => {
  assert.equal(daysBetween('2026-03-28', '2026-03-30'), 2);
  assert.equal(daysBetween('2026-10-24', '2026-10-26'), 2);
});

test('deadline is 2 years after the part 1 pass', () => {
  const r = calculateDeadlines({ part1Passed: '2025-06-10', stage: 'part3', today: '2026-12-03' });
  assert.equal(r.kind, 'result');
  if (r.kind !== 'result') return;
  assert.equal(r.qualifyBy, '2027-06-10');
  assert.equal(r.daysLeft, 189);
  assert.equal(r.status, 'tight');
  assert.equal(r.items[0].label, 'Book each part 3 attempt by');
});

test('status bands', () => {
  const s = (p1: string) => { const r = calculateDeadlines({ part1Passed: p1, stage: 'part2', today: '2026-12-03' }); return r.kind === 'result' ? r.status : r.kind; };
  assert.equal(s('2026-11-01'), 'ok');
  assert.equal(s('2025-09-01'), 'tight');
  assert.equal(s('2025-04-01'), 'urgent');
  assert.equal(s('2024-11-01'), 'expired');
});

test('trainee licence runs 6 months and items are in date order', () => {
  const r = calculateDeadlines({ part1Passed: '2025-01-20', stage: 'part3', licenceStart: '2026-09-01', today: '2026-12-03' });
  assert.equal(r.kind, 'result');
  if (r.kind !== 'result') return;
  assert.deepEqual(r.items.map((i) => [i.id, i.date]), [['licence', '2027-03-01'], ['qualify', '2027-01-20']].sort((a, b) => a[1].localeCompare(b[1])));
});

test('after part 3: certificate within 12 months, no qualifying deadline', () => {
  const r = calculateDeadlines({ part1Passed: '2025-01-20', stage: 'passed', part3Passed: '2026-11-30', today: '2026-12-03' });
  assert.equal(r.kind, 'result');
  if (r.kind !== 'result') return;
  assert.deepEqual(r.items.map((i) => i.id), ['certificate']);
  assert.equal(r.items[0].date, '2027-11-30');
});

test('bad input is reported, not thrown', () => {
  assert.equal(calculateDeadlines({ part1Passed: '', stage: 'part2', today: '2026-12-03' }).kind, 'invalid');
  assert.equal(calculateDeadlines({ part1Passed: '2027-01-01', stage: 'part2', today: '2026-12-03' }).kind, 'invalid');
  assert.equal(calculateDeadlines({ part1Passed: '2025-01-01', stage: 'part3', licenceStart: '2024-01-01', today: '2026-12-03' }).kind, 'invalid');
  assert.equal(calculateDeadlines({ part1Passed: '2025-01-01', stage: 'passed', today: '2026-12-03' }).kind, 'invalid');
});
