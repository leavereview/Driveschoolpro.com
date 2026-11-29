/**
 * Real customer quotes, verbatim from Trustpilot.
 *
 * Rules: keep the text exactly as published, keep name + date + Trustpilot attribution, link to the
 * profile, and do NOT show the overall TrustScore (not allowed without a paid Trustpilot plan).
 * Per-review stars are each reviewer's own rating: every quote here is a 5-star review; if you add a
 * non-5-star quote, add a stars field and render it.
 * Re-check each quote still exists on Trustpilot before a deploy that changes this file; reviewers can
 * edit or delete them. Last checked against the live profile: 29 Nov 2026.
 */
export const TRUSTPILOT_PROFILE = 'https://uk.trustpilot.com/review/driveschoolpro.com';

export interface TrustpilotQuote {
  quote: string;
  name: string;
  date: string;
}

export const TRUSTPILOT_QUOTES = {
  spencer: {
    quote: 'This software is really helping me focus on delivering great training, rather than running a diary and finances.',
    name: 'Spencer',
    date: '19 November 2026',
  },
  james: {
    quote: 'It is easy to use, can be customized for any sized business, and the support is amazing.',
    name: 'James Sandbrook',
    date: '1 November 2026',
  },
  alex: {
    quote: 'The AI briefing is what really sets it apart from everything else.',
    name: 'Alex',
    date: '2 November 2026',
  },
  richard: {
    quote: "The DVSA competency tracking is the standout feature — I can record progress against all 27 skills after every lesson and my students can actually see where they're at.",
    name: 'Richard Smith',
    date: '10 April 2026',
  },
  eva: {
    quote: 'Super easy to use and has made my life a lot easier!',
    name: 'Eva',
    date: '15 November 2026',
  },
} satisfies Record<string, TrustpilotQuote>;

export type TrustpilotQuoteId = keyof typeof TRUSTPILOT_QUOTES;

/** Order used by the full reviews block when a page does not pick its own. */
export const DEFAULT_QUOTE_ORDER: TrustpilotQuoteId[] = ['spencer', 'james', 'alex', 'richard', 'eva'];
