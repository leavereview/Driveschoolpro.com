/**
 * Pure helpers for BusinessNameCapture. Kept free of DOM and Google types so
 * `node --test` can exercise them without a browser.
 */

/**
 * Ad/UTM params forwarded from the landing URL to app.driveschoolpro.com/signup.
 * Same list as SignupAttribution.astro (the signup links) and the app's
 * ATTRIBUTION_QUERY_PARAMS; fbclid and msclkid were missing here, so a Facebook
 * or Bing visitor who signed up through the hero form arrived as "direct".
 */
export const TRACKING_PARAMS = [
  'utm_source',
  'utm_medium',
  'utm_campaign',
  'utm_term',
  'utm_content',
  'gclid',
  'gbraid',
  'wbraid',
  'msclkid',
  'fbclid',
] as const;

const MAX_PARAM_LENGTH = 500;

export function pickTrackingParams(search: string): Array<[string, string]> {
  const params = new URLSearchParams(search);
  const out: Array<[string, string]> = [];
  for (const key of TRACKING_PARAMS) {
    const value = params.get(key)?.trim();
    if (value) out.push([key, value.slice(0, MAX_PARAM_LENGTH)]);
  }
  return out;
}

/**
 * A place_id only travels while the field still shows the suggestion it came
 * from. Any edit means the visitor is naming something else.
 */
export function reconcilePlaceId(
  placeId: string | null,
  pickedName: string | null,
  currentValue: string,
): string | null {
  if (!placeId || pickedName === null) return null;
  return currentValue.trim() === pickedName.trim() ? placeId : null;
}

const OWN_SITE_HOST = /(^|\.)driveschoolpro\.com$/;

/**
 * `dsp_ref` (the external referrer host, e.g. facebook.com) and `dsp_page` (the
 * page the form was submitted on), as SignupAttribution.astro adds to signup
 * links. Facebook's in-app browser drops the referrer on the cross-site hop to
 * the app, so the site must pass it on. Our own hosts are never a source.
 */
export function pickReferrerParams(referrer: string, pathname: string): Array<[string, string]> {
  const out: Array<[string, string]> = [];
  try {
    if (referrer) {
      const host = new URL(referrer).hostname.toLowerCase();
      if (host && !OWN_SITE_HOST.test(host)) out.push(['dsp_ref', host.slice(0, MAX_PARAM_LENGTH)]);
    }
  } catch {
    // not a URL: no referrer
  }
  if (pathname) out.push(['dsp_page', pathname.slice(0, MAX_PARAM_LENGTH)]);
  return out;
}

/**
 * The first page of this visit and the site that sent the visitor there (#2113). The app stores
 * `dsp_entry` as Organization.signupEntryPage; `dsp_page` keeps meaning the page the link was
 * clicked on.
 */
export interface SessionEntry {
  page: string;
  ref?: string;
  /** The landing page's UTMs and click ids (#220), so a later page's signup link still carries them. */
  tags?: Array<[string, string]>;
}

/**
 * The visit's entry: the stored one if there is one; otherwise this page, when the visitor did not
 * come from our own site (an external or empty referrer). A page reached from outside the site with
 * its own UTMs or click ids replaces the stored entry (#220). Arriving from our own site with nothing
 * stored (storage not allowed, or a new tab) means the entry is unknown: null, never a guess.
 */
export function resolveEntry(
  stored: SessionEntry | null,
  referrer: string,
  pathname: string,
  search = '',
): SessionEntry | null {
  let host = '';
  try {
    if (referrer) host = new URL(referrer).hostname.toLowerCase();
  } catch {
    host = '';
  }
  const ownSite = Boolean(host) && OWN_SITE_HOST.test(host);
  const tags = pickTrackingParams(search);
  // A new ad or campaign click from outside the site starts a new entry, so later pages credit it
  // rather than an older click in the same tab (#220).
  const newCampaign = tags.length > 0 && !ownSite;
  if (stored && typeof stored.page === 'string' && stored.page && !newCampaign) return stored;
  if (ownSite || !pathname) return null;
  const entry: SessionEntry = { page: pathname.slice(0, MAX_PARAM_LENGTH) };
  if (host) entry.ref = host.slice(0, MAX_PARAM_LENGTH);
  if (tags.length) entry.tags = tags;
  return entry;
}

/** Keeps only known tracking params with non-empty string values, capped, in TRACKING_PARAMS order. */
function cleanTags(raw: unknown): Array<[string, string]> {
  if (!Array.isArray(raw)) return [];
  const search = new URLSearchParams();
  for (const pair of raw) {
    if (Array.isArray(pair) && typeof pair[0] === 'string' && typeof pair[1] === 'string') search.set(pair[0], pair[1]);
  }
  return pickTrackingParams(search.toString());
}

/** Parses a stored entry; anything malformed is treated as nothing stored. */
export function parseEntry(raw: string | null): SessionEntry | null {
  if (!raw) return null;
  try {
    const v = JSON.parse(raw) as unknown;
    if (!v || typeof v !== 'object') return null;
    const { page, ref, tags } = v as { page?: unknown; ref?: unknown; tags?: unknown };
    if (typeof page !== 'string' || !page) return null;
    const entry: SessionEntry = { page };
    if (typeof ref === 'string' && ref) entry.ref = ref;
    const clean = cleanTags(tags);
    if (clean.length) entry.tags = clean;
    return entry;
  } catch {
    return null;
  }
}

/**
 * Adds `dsp_entry` and, when this page has no external referrer of its own, the entry's referrer as
 * `dsp_ref`, so a visitor who reads two pages before signing up is still credited to the search
 * engine or site that sent them rather than to driveschoolpro.com. The landing page's UTMs and click
 * ids are added too (#220), but only when this page's address has none of its own: a newer ad click
 * replaces the old campaign as a whole, never mixed with it.
 */
export function withEntryParams(params: Array<[string, string]>, entry: SessionEntry | null): Array<[string, string]> {
  if (!entry) return params;
  const tracking = new Set<string>(TRACKING_PARAMS);
  const hasOwnTags = params.some(([k]) => tracking.has(k));
  const out = [...params, ...(hasOwnTags ? [] : (entry.tags ?? [])), ['dsp_entry', entry.page] as [string, string]];
  if (entry.ref && !params.some(([k]) => k === 'dsp_ref')) out.push(['dsp_ref', entry.ref]);
  return out;
}

/** What the page knows about where a sign-up link or form sits. */
export interface CtaContext {
  /** `data-cta` on the control or an ancestor: the explicit name, when a page gives one. */
  dataCta?: string | null;
  inNav?: boolean;
  /** `id` of the nearest `<section>`. */
  sectionId?: string | null;
  /** Text of that section's first h1 or h2, for sections with no id. */
  sectionHeading?: string | null;
  inFooter?: boolean;
  /** The control's own id (the phone sticky bar has one and sits outside every section). */
  elementId?: string | null;
}

const MAX_CTA_LENGTH = 40;

function slug(value: string | null | undefined): string {
  return (value ?? '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_CTA_LENGTH)
    .replace(/-+$/, '');
}

/**
 * A short name for where a sign-up control sits on the page (`dsp_cta` on the link, `cta_position`
 * on the GA4 event), so sign-ups can be counted by button. Needs no cookie and stores nothing.
 * First match wins: an explicit `data-cta`, the nav, the section's id, the section's heading, the
 * footer, the control's own id, then "body".
 */
export function ctaPosition(c: CtaContext): string {
  return (
    slug(c.dataCta) ||
    (c.inNav ? 'nav' : '') ||
    slug(c.sectionId) ||
    slug(c.sectionHeading) ||
    (c.inFooter ? 'footer' : '') ||
    slug(c.elementId) ||
    'body'
  );
}
