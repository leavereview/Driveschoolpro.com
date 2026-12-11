/**
 * verify-seo.js fails any indexable page with fewer than 2 inbound internal links. A new page normally gets
 * them by being linked from existing pages, but John's SEO rule (2 Dec 2026) allows one change per existing
 * page per 4 weeks, so those links can't be added the day the new page ships.
 *
 * A page listed here may have fewer than 2 inbound links until its date (inclusive): the build warns instead
 * of failing. From the day after, the normal rule applies and the build fails, so the follow-up links can't be
 * forgotten. Remove the entry once the links are in.
 */
export const INBOUND_LINK_GRACE = {
  // /switch/ (4 Dec 2026). Links go on /switch/total-drive/ and /switch/mydrivetime/ (free from 26 Dec 2026)
  // and /pricing/ (free from 27 Dec 2026); the exact diffs are in the PR body under "Lined up for later".
  '/switch/': '2027-01-10',
  // /tools/pass-card/ (9 Dec 2026, #175 trimmed to the new page only). Follow-up links were in the original PR:
  // the four driving-test blog posts (junctions, parallel parking, bay parking, emergency stop; free now) and
  // /tools/adi-income-tax-calculator/ (free from 10 Dec 2026). The footer link is site-wide: John decides.
  '/tools/pass-card/': '2027-01-10',
  // /for-trainers/ (9 Dec 2026). The one planned link, from /free-for-trainee-instructors/, is a separate PR that
  // can't merge before 11 Dec 2026. Remove this entry once two pages link to it.
  '/for-trainers/': '2027-01-10',
};

/**
 * @param {string} pagePath  e.g. '/switch/'
 * @param {string} today     'YYYY-MM-DD' (UTC)
 * @param {Record<string, string>} grace
 * @returns {string | null}  the grace end date while it applies, otherwise null
 */
export function inboundGraceUntil(pagePath, today, grace = INBOUND_LINK_GRACE) {
  const until = grace[pagePath];
  if (!until || !/^\d{4}-\d{2}-\d{2}$/.test(until)) return null;
  return today <= until ? until : null;
}
