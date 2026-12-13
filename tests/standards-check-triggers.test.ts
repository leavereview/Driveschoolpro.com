import { test } from 'node:test';
import assert from 'node:assert/strict';
import { assessTriggers, TRIGGERS, MIN_TESTS, TRIGGERS_NEEDED, type PupilTestData, type IndicatorId } from '../src/utils/standards-check-triggers.ts';

/** Shorthand matching the order GOV.UK's worked examples use. */
const data = (tests: number, drivingFaults: number, seriousFaults: number, interventions: number, passes: number): PupilTestData =>
  ({ tests, drivingFaults, seriousFaults, interventions, passes });

function result(d: PupilTestData) {
  const r = assessTriggers(d);
  assert.equal(r.kind, 'result', `expected a result, got ${JSON.stringify(r)}`);
  if (r.kind !== 'result') throw new Error('unreachable');
  return r;
}
const hitIds = (d: PupilTestData): IndicatorId[] => result(d).indicators.filter((i) => i.hit).map((i) => i.id);

test('thresholds are the GOV.UK values', () => {
  assert.deepEqual(TRIGGERS, { drivingFaultsPerTest: 6, seriousFaultsPerTest: 0.55, interventionPct: 10, passRatePct: 55 });
  assert.equal(MIN_TESTS, 5);
  assert.equal(TRIGGERS_NEEDED, 3);
});

test('GOV.UK example: no triggers met (30 tests, 135 driving faults, 13 serious, 2 interventions, 17 passes)', () => {
  const r = result(data(30, 135, 13, 2, 17));
  assert.equal(r.hits, 0);
  assert.equal(r.likelyCalled, false);
});

test('GOV.UK example: 1 trigger met is physical intervention (30, 130, 14, 3, 18)', () => {
  assert.deepEqual(hitIds(data(30, 130, 14, 3, 18)), ['intervention']);
  assert.equal(result(data(30, 130, 14, 3, 18)).likelyCalled, false);
});

test('GOV.UK example: 2 triggers met are serious faults and pass rate (20, 95, 12, 1, 8)', () => {
  assert.deepEqual(hitIds(data(20, 95, 12, 1, 8)), ['serious', 'passRate']);
  assert.equal(result(data(20, 95, 12, 1, 8)).likelyCalled, false);
});

test('GOV.UK example: 3 triggers met means a check is triggered (30, 255, 17, 3, 18)', () => {
  const r = result(data(30, 255, 17, 3, 18));
  assert.deepEqual(hitIds(data(30, 255, 17, 3, 18)), ['driving', 'serious', 'intervention']);
  assert.equal(r.hits, 3);
  assert.equal(r.likelyCalled, true);
});

test('GOV.UK example: all 4 triggers met (20, 120, 12, 4, 8)', () => {
  const r = result(data(20, 120, 12, 4, 8));
  assert.equal(r.hits, 4);
  assert.equal(r.likelyCalled, true);
});

test('values exactly on a trigger count as hits', () => {
  // 6.0 driving faults, 0.55 serious, 10% interventions, 55% pass rate
  assert.deepEqual(hitIds(data(20, 120, 11, 2, 11)), ['driving', 'serious', 'intervention', 'passRate']);
});

test('values just inside the safe side are not hits', () => {
  // 119/20 = 5.95, 10/20 = 0.5, 1/20 = 5%, 12/20 = 60%
  assert.deepEqual(hitIds(data(20, 119, 10, 1, 12)), []);
});

test('display values are rounded for people, comparisons are not', () => {
  const r = result(data(30, 135, 13, 2, 17));
  const byId = Object.fromEntries(r.indicators.map((i) => [i.id, i.display]));
  assert.deepEqual(byId, { driving: '4.5', serious: '0.43', intervention: '6.67%', passRate: '56.67%' });
});

test('a value just short of a trigger never displays as the trigger value', () => {
  // 6/11 = 0.545 serious faults rounds to 0.55 and 1199/200 = 5.995 driving faults rounds to 6,
  // which would sit next to "0.55 or more" / "6 or more" and "Not reached".
  const a = Object.fromEntries(result(data(11, 30, 6, 0, 8)).indicators.map((i) => [i.id, i.display]));
  assert.equal(a.serious, '0.54');
  const b = Object.fromEntries(result(data(200, 1199, 10, 0, 150)).indicators.map((i) => [i.id, i.display]));
  assert.equal(b.driving, '5.99');
});

test('the displayed value always agrees with Reached / Not reached', () => {
  const trig: Record<IndicatorId, { at: number; higherIsWorse: boolean }> = {
    driving: { at: TRIGGERS.drivingFaultsPerTest, higherIsWorse: true },
    serious: { at: TRIGGERS.seriousFaultsPerTest, higherIsWorse: true },
    intervention: { at: TRIGGERS.interventionPct, higherIsWorse: true },
    passRate: { at: TRIGGERS.passRatePct, higherIsWorse: false },
  };
  const check = (d: PupilTestData) => {
    for (const i of result(d).indicators) {
      const shown = Number(i.display.replace('%', ''));
      const { at, higherIsWorse } = trig[i.id];
      const onHitSide = higherIsWorse ? shown >= at : shown <= at;
      assert.equal(onHitSide, i.hit, `${i.id} shows ${i.display} but hit=${i.hit} for ${JSON.stringify(d)}`);
    }
  };
  for (let t = MIN_TESTS; t <= 2000; t++) {
    // Counts either side of each trigger: the only places a rounded display can cross it.
    const near = (perTest: number) => [Math.floor(perTest * t) - 1, Math.floor(perTest * t), Math.ceil(perTest * t)].filter((n) => n >= 0);
    for (const df of near(6)) check(data(t, df, 0, 0, t));
    for (const sf of near(0.55)) check(data(t, 0, sf, 0, t));
    for (const iv of near(0.1).filter((n) => n <= t)) check(data(t, 0, 0, iv, t));
    for (const ps of near(0.55).filter((n) => n <= t)) check(data(t, 0, 0, 0, ps));
  }
});

test('fewer than 5 tests: the indicators are not used', () => {
  assert.deepEqual(assessTriggers(data(4, 40, 4, 1, 1)), { kind: 'too-few', tests: 4 });
  assert.deepEqual(assessTriggers(data(0, 0, 0, 0, 0)), { kind: 'too-few', tests: 0 });
  assert.equal(result(data(5, 10, 1, 0, 3)).kind, 'result');
});

test('passes or interventions above the number of tests are invalid', () => {
  assert.equal(assessTriggers(data(10, 20, 2, 0, 11)).kind, 'invalid');
  assert.equal(assessTriggers(data(10, 20, 2, 11, 5)).kind, 'invalid');
});

test('negative, fractional or missing numbers are invalid', () => {
  assert.equal(assessTriggers(data(10, -1, 2, 0, 5)).kind, 'invalid');
  assert.equal(assessTriggers(data(10.5, 20, 2, 0, 5)).kind, 'invalid');
  assert.equal(assessTriggers(data(Number.NaN, 20, 2, 0, 5)).kind, 'invalid');
  assert.equal(assessTriggers(data(10, 20, Number.NaN, 0, 5)).kind, 'invalid');
});
