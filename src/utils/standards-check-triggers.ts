/**
 * "Will I be called for a standards check?" checker for /become-a-driving-instructor/standards-check/.
 * Shared by the page's client script and tests/standards-check-triggers.test.ts.
 *
 * Source: GOV.UK, "Approved driving instructor (ADI) standards check: indicators and triggers"
 * (updated 17 May 2023, checked 2 December 2026). DVSA looks at the car driving tests of pupils
 * you brought in the last 12 months (rolling), where your badge was in the windscreen. The 4
 * indicators and their trigger points:
 *  - average driving faults per test: 6 or greater
 *  - average serious faults per test: 0.55 or greater
 *  - tests where the examiner took physical action: 10% or higher
 *  - pass rate: 55% or lower
 * Reaching 3 or more triggers means DVSA will write and ask you to book a check. The indicators
 * are only used if you bring 5 or more pupils for tests in 12 months.
 *
 * Comparisons use integer cross-multiplication so a value exactly on a trigger counts as a hit
 * with no floating-point error. Nothing here is stored or sent anywhere.
 */

export const TRIGGERS_CHECKED = '2026-12-02';

export const TRIGGERS = { drivingFaultsPerTest: 6, seriousFaultsPerTest: 0.55, interventionPct: 10, passRatePct: 55 } as const;
export const MIN_TESTS = 5;
export const TRIGGERS_NEEDED = 3;

export interface PupilTestData {
  tests: number;
  drivingFaults: number;
  seriousFaults: number;
  interventions: number;
  passes: number;
}

export type IndicatorId = 'driving' | 'serious' | 'intervention' | 'passRate';

export interface Indicator {
  id: IndicatorId;
  label: string;
  value: number;
  display: string;
  trigger: string;
  hit: boolean;
}

export type TriggerOutcome =
  | { kind: 'invalid'; message: string }
  | { kind: 'too-few'; tests: number }
  | { kind: 'result'; indicators: Indicator[]; hits: number; likelyCalled: boolean };

const isCount = (n: number) => Number.isInteger(n) && n >= 0;

/** Rounds to 2 decimal places and drops trailing zeros: 4.5, 0.43, 6.67. */
const round2 = (n: number) => Math.round(n * 100) / 100;

/**
 * The value shown to the reader. Plain rounding can carry a value just short of a trigger onto it
 * (6 serious faults in 11 tests is 0.545, which rounds to 0.55), which would sit next to "Not reached".
 * So a value that misses the trigger is held at the nearest 2-decimal value on the safe side.
 */
function shown(value: number, triggerAt: number, higherIsWorse: boolean, hit: boolean): string {
  let r = round2(value);
  if (!hit && higherIsWorse && r >= triggerAt) r = (Math.round(triggerAt * 100) - 1) / 100;
  if (!hit && !higherIsWorse && r <= triggerAt) r = (Math.round(triggerAt * 100) + 1) / 100;
  return String(r);
}

export function assessTriggers(d: PupilTestData): TriggerOutcome {
  const fields: (keyof PupilTestData)[] = ['tests', 'drivingFaults', 'seriousFaults', 'interventions', 'passes'];
  if (!fields.every((f) => isCount(d[f]))) {
    return { kind: 'invalid', message: 'Enter whole numbers of 0 or more in every box.' };
  }
  if (d.passes > d.tests) return { kind: 'invalid', message: 'Passes cannot be more than the number of tests.' };
  if (d.interventions > d.tests) {
    return { kind: 'invalid', message: 'Tests with physical intervention cannot be more than the number of tests.' };
  }
  if (d.tests < MIN_TESTS) return { kind: 'too-few', tests: d.tests };

  const t = d.tests;
  const hit = {
    driving: d.drivingFaults >= 6 * t,
    serious: d.seriousFaults * 100 >= 55 * t,
    intervention: d.interventions * 10 >= t,
    passRate: d.passes * 100 <= 55 * t,
  };
  const indicators: Indicator[] = [
    {
      id: 'driving',
      label: 'Average driving faults per test',
      value: d.drivingFaults / t,
      display: shown(d.drivingFaults / t, TRIGGERS.drivingFaultsPerTest, true, hit.driving),
      trigger: '6 or more',
      hit: hit.driving,
    },
    {
      id: 'serious',
      label: 'Average serious faults per test',
      value: d.seriousFaults / t,
      display: shown(d.seriousFaults / t, TRIGGERS.seriousFaultsPerTest, true, hit.serious),
      trigger: '0.55 or more',
      hit: hit.serious,
    },
    {
      id: 'intervention',
      label: 'Tests where the examiner took physical action',
      value: (d.interventions / t) * 100,
      display: `${shown((d.interventions / t) * 100, TRIGGERS.interventionPct, true, hit.intervention)}%`,
      trigger: '10% or more',
      hit: hit.intervention,
    },
    {
      id: 'passRate',
      label: 'Pass rate',
      value: (d.passes / t) * 100,
      display: `${shown((d.passes / t) * 100, TRIGGERS.passRatePct, false, hit.passRate)}%`,
      trigger: '55% or less',
      hit: hit.passRate,
    },
  ];
  const hits = indicators.filter((i) => i.hit).length;
  return { kind: 'result', indicators, hits, likelyCalled: hits >= TRIGGERS_NEEDED };
}
