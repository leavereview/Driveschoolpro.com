/**
 * ADI qualifying deadline calculator for /become-a-driving-instructor/2-year-rule/ (3 Dec 2026).
 * Shared by the page's client script and tests/adi-deadlines.test.ts.
 *
 * Rules (GOV.UK, DVSA and the 2005 regulations, checked 3 December 2026; sources listed on the page):
 *  - Within 2 years of passing ADI part 1 you must pass part 2 and book (apply for) part 3. GOV.UK's part 3
 *    page: "You must book the next attempt within 2 years of passing your ADI part 1 test". Regulation 3(4)(c)
 *    of the Motor Cars (Driving Instruction) Regulations 2005 makes the application the deadline, so a part 3
 *    test booked in time can take place after the 2 years end. Nothing official says the same of part 2.
 *  - A trainee driving instructor licence lasts 6 months.
 *  - Apply for your first ADI certificate within 12 months of passing part 3.
 *
 * Dates are plain calendar dates (YYYY-MM-DD) handled in UTC so a user's timezone or a clock
 * change can never move a deadline by a day. Nothing is stored or sent anywhere.
 */

export const DEADLINES_CHECKED = '2026-12-03';
export const QUALIFY_YEARS = 2;
export const TRAINEE_LICENCE_MONTHS = 6;
export const CERTIFICATE_MONTHS = 12;

export type Stage = 'part2' | 'part3' | 'passed';

export interface DeadlineInput {
  /** Date you passed ADI part 1, YYYY-MM-DD. */
  part1Passed: string;
  /** Where you are now. */
  stage: Stage;
  /** Trainee licence start date, YYYY-MM-DD, if you hold one. */
  licenceStart?: string;
  /** Date you passed part 3, YYYY-MM-DD, if stage is 'passed'. */
  part3Passed?: string;
  /** Today's date, YYYY-MM-DD (passed in so tests are stable). */
  today: string;
}

export interface DatedItem {
  id: 'qualify' | 'licence' | 'certificate';
  label: string;
  date: string;
  daysLeft: number;
}

export type DeadlineOutcome =
  | { kind: 'invalid'; message: string }
  | { kind: 'result'; items: DatedItem[]; qualifyBy: string; daysLeft: number; weeksLeft: number; status: 'ok' | 'tight' | 'urgent' | 'expired' };

const ISO = /^\d{4}-\d{2}-\d{2}$/;

/** Parse YYYY-MM-DD to a UTC timestamp, or null if it is not a real calendar date. */
export function parseDate(s: string | undefined): number | null {
  if (!s || !ISO.test(s)) return null;
  const [y, m, d] = s.split('-').map(Number);
  const t = Date.UTC(y, m - 1, d);
  const back = new Date(t);
  if (back.getUTCFullYear() !== y || back.getUTCMonth() !== m - 1 || back.getUTCDate() !== d) return null;
  return t;
}

export function toIso(t: number): string {
  return new Date(t).toISOString().slice(0, 10);
}

/**
 * Add whole calendar months. If the target month is shorter (31 Aug + 6 months, 29 Feb + 2 years),
 * the date falls back to that month's last day rather than spilling into the next month.
 */
export function addMonths(iso: string, months: number): string {
  const t = parseDate(iso);
  if (t === null) throw new Error(`Not a date: ${iso}`);
  const d = new Date(t);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + months;
  const day = d.getUTCDate();
  const lastDay = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  return toIso(Date.UTC(y, m, Math.min(day, lastDay)));
}

const DAY = 86_400_000;
export function daysBetween(fromIso: string, toIsoDate: string): number {
  return Math.round(((parseDate(toIsoDate) as number) - (parseDate(fromIso) as number)) / DAY);
}

/** Thresholds for the status colour, in days left to pass part 2 and 3. */
export const TIGHT_DAYS = 365;
export const URGENT_DAYS = 183;

export function calculateDeadlines(input: DeadlineInput): DeadlineOutcome {
  const p1 = parseDate(input.part1Passed);
  const today = parseDate(input.today);
  if (p1 === null) return { kind: 'invalid', message: 'Enter the date you passed ADI part 1.' };
  if (today === null) return { kind: 'invalid', message: 'Today\'s date could not be read.' };
  if (p1 > today) return { kind: 'invalid', message: 'Your part 1 pass date is in the future. Check the date.' };

  const qualifyBy = addMonths(input.part1Passed, QUALIFY_YEARS * 12);
  const daysLeft = daysBetween(input.today, qualifyBy);
  const items: DatedItem[] = [];

  if (input.stage !== 'passed') {
    items.push({ id: 'qualify', label: input.stage === 'part2' ? 'Pass ADI part 2 and book part 3 by' : 'Book each part 3 attempt by', date: qualifyBy, daysLeft });
  }

  if (input.licenceStart) {
    const ls = parseDate(input.licenceStart);
    if (ls === null) return { kind: 'invalid', message: 'Enter a real date for your trainee licence start, or leave it blank.' };
    if (ls < p1) return { kind: 'invalid', message: 'Your trainee licence cannot start before you passed part 1. Check the dates.' };
    const ends = addMonths(input.licenceStart, TRAINEE_LICENCE_MONTHS);
    items.push({ id: 'licence', label: 'Trainee licence runs out', date: ends, daysLeft: daysBetween(input.today, ends) });
  }

  if (input.stage === 'passed') {
    const p3 = parseDate(input.part3Passed);
    if (p3 === null) return { kind: 'invalid', message: 'Enter the date you passed ADI part 3.' };
    if (p3 < p1) return { kind: 'invalid', message: 'Part 3 cannot be passed before part 1. Check the dates.' };
    if (p3 > today) return { kind: 'invalid', message: 'Your part 3 pass date is in the future. Check the date.' };
    const cert = addMonths(input.part3Passed as string, CERTIFICATE_MONTHS);
    items.push({ id: 'certificate', label: 'Apply for your first ADI certificate by', date: cert, daysLeft: daysBetween(input.today, cert) });
  }

  items.sort((a, b) => a.date.localeCompare(b.date));
  const status = input.stage === 'passed' ? 'ok' : daysLeft < 0 ? 'expired' : daysLeft < URGENT_DAYS ? 'urgent' : daysLeft < TIGHT_DAYS ? 'tight' : 'ok';
  return { kind: 'result', items, qualifyBy, daysLeft, weeksLeft: Math.floor(daysLeft / 7), status };
}
