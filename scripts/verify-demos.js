/**
 * Demo verification — asserts every <video> the site emits is a well-formed,
 * accessible, performance-safe product demo, and that the homepage carries the
 * section anchors its links depend on and the 1-minute demo that plays in place.
 *
 * Sits alongside verify-seo.js (structure) and verify-claims.js (truth).
 * This one covers the benefit-architecture invariants from
 * docs/superpowers/specs/2026-09-10-driveschoolpro-benefit-architecture-design.md
 *
 * Note this cannot see INSIDE an MP4. A flag-hidden feature appearing in a clip
 * is a false claim no script here will catch — check each clip against
 * src/config/features.ts by eye before publishing it.
 */
import fs from 'node:fs';
import path from 'node:path';

const distDir = path.join(process.cwd(), 'dist');
const errors = [];

function walk(dir) {
  const out = [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) out.push(...walk(full));
    else if (e.name.endsWith('.html')) out.push(full);
  }
  return out;
}

/** Required attributes on every emitted <video>, with why each one matters. */
const VIDEO_RULES = [
  [/\bmuted\b/, 'muted — browsers block autoplay of unmuted video'],
  [/\bloop\b/, 'loop — demo clips must cycle'],
  [/\bplaysinline\b/, 'playsinline — iOS Safari goes fullscreen without it'],
  [/preload="none"/, 'preload="none" — four of five clips are below the fold'],
  [/poster="[^"]+"/, 'poster — the fallback still, shown before load'],
  [/\bwidth="\d+"/, 'width — prevents layout shift'],
  [/\bheight="\d+"/, 'height — prevents layout shift'],
  [/aria-label="[^"]+"/, 'aria-label — <video> has no alt attribute'],
  [/data-src="[^"]+"/, 'data-src — the real source, swapped in by the observer'],
];

/**
 * Voiced how-to videos (marked data-howto, e.g. /start/first-pupil/) are watched on purpose, with sound and
 * native controls, so the silent-loop rules (muted, loop, lazy data-src) do not apply. They still need the
 * accessibility and layout attributes, plus controls.
 */
const HOWTO_RULES = [
  [/\bcontrols\b/, 'controls — a voiced how-to must be playable and pausable'],
  [/\bplaysinline\b/, 'playsinline — iOS Safari goes fullscreen without it'],
  [/poster="[^"]+"/, 'poster — the fallback still, shown before load'],
  [/\bwidth="\d+"/, 'width — prevents layout shift'],
  [/\bheight="\d+"/, 'height — prevents layout shift'],
  [/aria-label="[^"]+"/, 'aria-label — <video> has no alt attribute'],
];

/**
 * Anchors other things link to: the skits point at three of the product sections, and the nav's
 * "Reviews" and "Pricing" links point at /#reviews and the pricing cards.
 */
const HOME_ANCHORS = [
  'the-week',
  'log-the-lesson',
  'know-what-to-teach',
  'paid-before-they-turn-up',
  'reviews',
  'pricing',
];

const files = walk(distDir);

for (const file of files) {
  const html = fs.readFileSync(file, 'utf8');
  const rel = path.relative(distDir, file);

  for (const tag of html.match(/<video\b[^>]*>/g) || []) {
    const howto = /\bdata-howto\b/.test(tag);
    for (const [re, why] of howto ? HOWTO_RULES : VIDEO_RULES) {
      if (!re.test(tag)) errors.push(`${rel}: <video> missing ${why}`);
    }
    // A literal src= would defeat preload="none" and download on parse.
    if (!howto && /\ssrc="/.test(tag)) {
      errors.push(`${rel}: <video> has a literal src= — use data-src so preload="none" holds`);
    }
    // The poster must actually exist, or the fallback is a broken image.
    const poster = tag.match(/poster="([^"]+)"/);
    if (poster && poster[1].startsWith('/')) {
      const p = path.join(distDir, poster[1]);
      if (!fs.existsSync(p)) errors.push(`${rel}: poster not found in dist: ${poster[1]}`);
    }
  }
}

// A played clip's end panel (src/components/PlayableClip.astro) is shown and hidden with the `hidden`
// attribute. A display class on the same element beats that attribute, so the panel never hides: from
// 5 to 21 Dec 2026 it covered every clip from the first second, and "Watch again" looked dead.
const DISPLAY_CLASS = /^(?:[a-z0-9-]+:)*(?:block|inline|inline-block|flex|inline-flex|grid|inline-grid|table|contents|flow-root)$/;
for (const file of files) {
  const rel = path.relative(distDir, file);
  for (const tag of fs.readFileSync(file, 'utf8').match(/<div\b[^>]*\sdata-end(?=[\s>=])[^>]*>/g) || []) {
    const classes = (tag.match(/class="([^"]*)"/)?.[1] || '').split(/\s+/);
    const bad = classes.filter((c) => DISPLAY_CLASS.test(c));
    if (bad.length) errors.push(`${rel}: clip end panel has "${bad.join(' ')}" on the element that takes \`hidden\`, so it never hides; put it on the inner wrapper`);
  }
}

const home = fs.readFileSync(path.join(distDir, 'index.html'), 'utf8');
for (const id of HOME_ANCHORS) {
  if (!home.includes(`id="${id}"`)) errors.push(`index.html: missing section anchor id="${id}"`);
}
// The hero's "Watch the 1-minute demo" link plays the demo in place (src/components/home/DemoVideo.astro):
// the link, the dialog it opens and the video's schema must all be on the page, once.
for (const [re, what] of [
  [/<a\b[^>]*\bdata-demo-open\b/g, 'the "Watch the 1-minute demo" link (data-demo-open)'],
  [/<dialog\b[^>]*\bdata-demo-dialog\b/g, 'the demo dialog (data-demo-dialog)'],
  [/"@type":\s*"VideoObject"/g, 'the demo VideoObject schema'],
]) {
  const count = (home.match(re) || []).length;
  if (count !== 1) errors.push(`index.html: expected ${what} exactly once, found ${count}`);
}

if (errors.length) {
  console.error(`\nverify-demos: ${errors.length} error(s)\n`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}
console.log(`verify-demos: OK (${files.length} pages checked)`);
