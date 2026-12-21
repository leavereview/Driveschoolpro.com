# Homepage clarity audit, 21 December 2026

From John's recorded phone walk (17:21): the app clips are not clear about what they show, and sections run into one another.
Judged on sign-ups (phone sign-up starts from the homepage), not rankings. Title, description, h1 and body copy did not change.

![John's phone, live, and this branch](home-clarity-2026-12-21.webp)

## What was wrong, and what changed

| # | Finding | Change |
|---|---|---|
| 1 | The phone was darkening the page. The site has no dark styles; Safari 27.3 (14 Dec 2026) can recolour light sites ("Adaptive Dark Mode"). White, grey and navy bands all came out near-black. | `<meta name="color-scheme" content="light only">` on every page (John's yes, 21 Dec 2026), WebKit's documented opt-out. |
| 2 | In normal light mode the bands barely differ either: white beside gray-50 is 1.05:1, and two pairs of neighbours were both white. | A visible tint (`brand-mist`, 1.15:1), strictly alternating with white and navy. Small print on it goes to gray-600 to stay readable. |
| 3 | The clips were cropped so close that the screen's title was gone. "Move a lesson" cut off the line reading "Tomorrow 16:00 → Tomorrow 12:00". | Each step opens on the whole phone screen, then moves in. A dot shows each tap. |
| 4 | Nothing said what a clip was showing, or whose phone it was. | A title ("Moving a lesson on your phone") and three numbered steps above each clip, with a bar that fills as it plays. |
| 5 | Richard's review and the four ticks read as one block. Eva's review in the hero read as more small print. | Richard's review is in a card; Eva's has a yellow bar. |
| 6 | Each product section opened with a grey italic line, which looked like a caption for the clip above. The "See how…" link looked like a title for the clip below. | A label ("Scheduling") and the heading come first, then the italic line. On phones the link follows the clip. |
| 7 | "Get reviews of your own" was a white card with a face in it, under three white review cards. | Navy card, so it does not read as a fourth review. |
| 8 | On phones the founder video came before any words about it. | Heading first, and the video is 220 px wide (was 180). |

## Approaches considered for the clips

- **Whole phone, bigger:** clear, but the app's text is about 70% of real size throughout.
- **Close-up plus captions:** readable, but the screen's own title is still missing.
- **Whole phone, then move in, with steps in HTML (chosen):** clear and readable. Costs height: the page is 15% longer on a phone, and the five clips total 1.7 MB (were 0.8 MB). They still load only when near the screen.

## Seen, not changed

- The red "Get started free" bar fills about 12% of the screen on an iPhone, because Safari extends its colour under the address bar. It is on every page and it is there for sign-ups, so it needs its own test.

## Follow-up the same evening: less text on the first screen (phones)

John asked if the first screen was "an overload of text". It was: 106 words on an iPhone 17, with four kinds of small print in a row
under the button. Now 79. Left is live before the change, right is after.

![First screen on an iPhone 17, before and after](home-first-screen-2026-12-21.webp)

| Cut below 768 px | Where it is still said |
|---|---|
| "Progress is logged against all 27 DVSA skills." | The progress section further down, and the hero from 768 px |
| "then free for ever up to 60 lessons a month" | The pricing cards, the closing sign-up form, and the hero from 768 px |
| "We'll set your school up from Google." | The hero from 768 px |

The clip's third step is now "Booked" at every width ("Booked, and they're emailed" took two lines), the review breaks evenly, and the
gaps between the blocks are wider. The headline, field, button, review and demo button stay: the last two were moved up here
on purpose earlier the same day.

## Follow-up the same evening: the solo-or-school tiles start sign-up

John tapped "I teach on my own" expecting sign-up and got another page to read. The words are an answer, so the tap is a decision; the
tile now acts on it. Left is live before the change, right is after.

![The two tiles, before and after](home-tiles-2026-12-21.webp)

- A tap anywhere on a tile goes to sign-up, and a "Get started free" button says so. "See how it works" still opens the page the
  tile used to open.
- Sign-ups are recorded as `solo-tile` or `school-tile` (`dsp_cta`, stored on the school as `signupCta`), so the two can be counted.
- Each description is two lines on a phone, not three.
- Not used: asking the school's name in the tile first. Sign-up asks for it anyway, so it would add a step.
