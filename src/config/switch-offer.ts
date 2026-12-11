/**
 * The switching offer (John, 4 Dec 2026): "we move you across for free, and a money-back guarantee".
 * Shown on /switch/. Kept here so the page, its FAQ schema and its tests read one set of numbers.
 *
 * GUARANTEE_MONTHS is Claude's pick to match the market and is NOT yet confirmed by John (PR
 * feat/switch-offer-page, "Decisions I made"). Change it here and every mention on /switch/ follows.
 * The Terms (clause 5.5) say fees already paid are not refunded; the PR body proposes clause 5.8 so the
 * guarantee stands in the contract as well as on the page.
 */

/** Months from the first payment for a paid plan in which a refund can be claimed. */
export const GUARANTEE_MONTHS = 6;

/** The support inbox the app's own "email us your list" offer uses (driveschoolpro SUPPORT_MAILTO_ADDRESS). */
export const SWITCH_EMAIL = 'info@driveschoolpro.com';

/** Prefilled like the app's photo offer (driveschoolpro src/lib/today/quiet-start.ts): subject only, no pupil data. */
export const SWITCH_MAILTO = `mailto:${SWITCH_EMAIL}?subject=${encodeURIComponent('Please add my pupils')}`;
