// /for-trainers/ link builder. Runs in the browser only; nothing is sent or stored.
// Link format (checked against driveschoolpro src/lib/signup/instructor-status.ts and src/lib/signup/attribution.ts):
// `trainee=1` pre-ticks the trainee box; utm_source and utm_medium are recorded as the signup source.

export const SLUG_MAX_LENGTH = 40;
export const SIGNUP_BASE = 'https://app.driveschoolpro.com/signup';

/** Lowercase a-z and 0-9, words joined by single hyphens, at most 40 characters. */
export function trainerSlug(input: string): string {
  return input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // é -> e
    .toLowerCase()
    .replace(/['‘’]/g, '') // apostrophes vanish: dave's -> daves
    .replace(/[^a-z0-9]+/g, '-') // anything else (spaces, &, punctuation) becomes one hyphen
    .replace(/^-+/, '')
    .slice(0, SLUG_MAX_LENGTH)
    .replace(/-+$/, '');
}

/** The signup link for a slug, or '' when there is no slug. */
export function trainerLink(slug: string): string {
  if (!slug) return '';
  return `${SIGNUP_BASE}?trainee=1&utm_source=${slug}&utm_medium=trainer`;
}

export function joiningLine(link: string): string {
  return `While you train, you can keep your diary, pupils and lesson notes in DriveSchoolPro for free: ${link}`;
}
