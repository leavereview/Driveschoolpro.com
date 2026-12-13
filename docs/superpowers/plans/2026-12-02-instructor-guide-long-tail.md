# Instructor guide long-tail pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Three new guide pages (standards check, trainee licence, Pass Plus instructor) wired into the `/become-a-driving-instructor/` section, ready to merge on or after 11 Dec 2026.

**Architecture:** Each page is an `.astro` file using `InstructorGuideLayout` (breadcrumbs, FAQ JSON-LD, side nav, sources, CTA). Shared fees and GOV.UK links live in `src/data/instructor-guide.ts`. The standards check page adds a browser-only trigger checker whose logic is a tested pure module.

**Tech Stack:** Astro 4, Tailwind, TypeScript, `node --test` for unit tests, `scripts/verify-seo.js` in postbuild.

**Spec:** `docs/superpowers/specs/2026-12-02-instructor-guide-long-tail-design.md`

## Global Constraints

- Every rule, fee and figure is from GOV.UK or DVSA's Despatch blog and appears in the page's `sources`. No competitor claims, no invented numbers, no testimonials.
- Product statements only repeat live feature pages: `/how-progress-works/` (27 DVSA skills, pupil portal), `/features/lesson-packages/` (package per lesson type), `/free-for-trainee-instructors/`.
- Titles ≤ 60 characters; meta descriptions 140–160 characters using benefit + data + CTA.
- Body copy ≥ 1,200 words per page (standards check and trainee licence aim for 1,800+; Pass Plus must not be padded).
- New pages show "Last checked 2 December 2026"; the 8 existing pages keep 12 November 2026.
- UK spelling, plain English, the same voice as `adi-part-3.astro` (short sentences, "GOV.UK says…", honest caveats).
- England, Scotland and Wales only.
- The PR merges on or after 11 Dec 2026 and only with John's yes (merging deploys).

## Review Focus

1. Blank or non-numeric fields in the trigger checker → no result shown and a plain prompt, never `NaN`.
2. Passes or interventions greater than tests → a validation message, not a verdict.
3. Fewer than 5 tests in 12 months → "the indicators are not used; one check per 4-year period", not a trigger verdict.
4. Values exactly on a trigger (0.55, 6, 10%, 55%) → counted as hit, with no floating-point error.
5. JavaScript off → every page still reads completely; the checker shows its explanation and the trigger table.

---

### Task 1: Shared data and layout date

**Files:**
- Modify: `src/data/instructor-guide.ts`
- Modify: `src/components/guide/InstructorGuideLayout.astro`

**Interfaces:**
- Produces: `FEES.passPlusStarter = 37`, `FEES.passPlusRefill = 29`; `GOVUK` keys `standardsBook`, `standardsTake`, `standardsWhat`, `standardsForm`, `standardsTriggers`, `standardsExaminer`, `traineeOptions`, `traineeUse`, `traineeExpiry`, `traineeApply`, `adi21t`, `codeOfPractice`, `passPlus`, `passPlusHow`, `passPlusCert`, `passPlusRegister`, `fees`, `despatchAdiServices`, `despatchTop5`. `InstructorGuideLayout` optional props `checked?: string` (ISO) and `checkedLabel?: string`, defaulting to `CHECKED` / `CHECKED_LABEL`, used for `modifiedDate`, the "Last checked" line, the sources note and `UpdatedLine`.

- [ ] **Step 1:** Add the fees and sources above (URLs exactly as fetched from GOV.UK on 2 Dec 2026).
- [ ] **Step 2:** Add the two optional props to the layout; existing pages pass nothing.
- [ ] **Step 3:** Run `npx astro check`. Expected: 0 errors.
- [ ] **Step 4:** Commit `feat(guide): Pass Plus fees, new GOV.UK sources, per-page checked date`.

### Task 2: Trigger checker logic

**Files:**
- Create: `src/utils/standards-check-triggers.ts`
- Test: `tests/standards-check-triggers.test.ts`

**Interfaces:**
- Produces:
  - `interface PupilTestData { tests: number; drivingFaults: number; seriousFaults: number; interventions: number; passes: number }`
  - `const TRIGGERS = { drivingFaultsPerTest: 6, seriousFaultsPerTest: 0.55, interventionPct: 10, passRatePct: 55 }`, `MIN_TESTS = 5`, `TRIGGERS_NEEDED = 3`, `TRIGGERS_CHECKED = '2026-12-02'`
  - `type IndicatorId = 'driving' | 'serious' | 'intervention' | 'passRate'`
  - `interface Indicator { id: IndicatorId; label: string; value: number; display: string; trigger: string; hit: boolean }`
  - `type TriggerOutcome = { kind: 'invalid'; message: string } | { kind: 'too-few'; tests: number } | { kind: 'result'; indicators: Indicator[]; hits: number; likelyCalled: boolean }`
  - `function assessTriggers(d: PupilTestData): TriggerOutcome`

- [ ] **Step 1: Write the failing tests** — GOV.UK's five worked examples, the edges and validation:

```ts
test('GOV.UK example: no triggers (30 tests, 135 df, 13 sf, 2 int, 17 passes)', () => {
  const r = assessTriggers({ tests: 30, drivingFaults: 135, seriousFaults: 13, interventions: 2, passes: 17 });
  assert.equal(r.kind, 'result'); assert.equal(r.hits, 0); assert.equal(r.likelyCalled, false);
});
test('GOV.UK example: 1 trigger (30, 130, 14, 3, 18) is intervention only', ...hits 1, intervention hit);
test('GOV.UK example: 2 triggers (20, 95, 12, 1, 8) are serious + pass rate', ...hits 2);
test('GOV.UK example: 3 triggers (30, 255, 17, 3, 18) → likelyCalled', ...hits 3, likelyCalled true);
test('GOV.UK example: 4 triggers (20, 120, 12, 4, 8)', ...hits 4);
test('boundaries count as hits: 11 sf / 20 tests, 6.0 df, 3/30 int, 55% pass', ...each hit true);
test('fewer than 5 tests → too-few', () => assert.deepEqual(assessTriggers({ tests: 4, ... }), { kind: 'too-few', tests: 4 }));
test('passes > tests, interventions > tests, negatives, decimals, NaN → invalid', ...kind 'invalid');
```

- [ ] **Step 2:** Run `node --test tests/standards-check-triggers.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3:** Implement `assessTriggers`. Compare with integer cross-multiplication (`drivingFaults >= 6 * tests`, `seriousFaults * 100 >= 55 * tests`, `interventions * 10 >= tests`, `passes * 100 <= 55 * tests`) so boundaries are exact; `display` rounds to 2 decimals.
- [ ] **Step 4:** Run `npm test`. Expected: all pass.
- [ ] **Step 5:** Commit `feat(guide): standards check trigger logic with GOV.UK worked examples`.

### Task 3: Standards check page

**Files:**
- Create: `src/pages/become-a-driving-instructor/standards-check.astro`

**Interfaces:**
- Consumes: `COMPETENCIES`, `AREAS` from `src/utils/part3-check.ts`; `assessTriggers`, `TRIGGERS`, `MIN_TESTS` from Task 2; `GOVUK`, `FEES` from Task 1.

Title `ADI Standards Check: Marking Sheet, Grades and Triggers`. H1 `The ADI standards check: how it works, how it is marked and how to prepare`. Sections: what it is and who must take it; when you are called (every 4 years, the 4 triggers table and worked example, DVSA's Sept 2026 statement that most ADIs had no check in 2024/25 and checks are increasing); the trigger checker; booking (free, letter 6 months ahead, engagement call); what to bring (certificate, pupil, car rules, recalled cars); on the day (45 minutes, 3-minute goals, ~40 minutes driving, allowed lesson types, trainer present, examiner's questions about the pupil, pupil record and CPD log); the marking sheet (17 competencies from `COMPETENCIES`, 0–3 scale); grades and automatic fails; DVSA's top 5 failure reasons; if you fail (3 attempts, removal, complaints and appeals); failing to attend; preparing (self-assessment tool, `/how-progress-works/` for the pupil record). 6–8 FAQs.

- [ ] **Step 1:** Write the page.
- [ ] **Step 2:** Add the checker: a static explanation and form in HTML, an inline `<script>` importing `assessTriggers` that renders on input, with no storage and no network.
- [ ] **Step 3:** `npm run build`. Expected: build and `verify-seo` pass (the page may warn about inbound links until Task 6).
- [ ] **Step 4:** In `npm run preview`, run GOV.UK's 3-trigger example through the checker; also try a blank field and passes > tests.
- [ ] **Step 5:** Commit `feat(guide): ADI standards check page with trigger checker`.

### Task 4: Trainee licence page

**Files:**
- Create: `src/pages/become-a-driving-instructor/trainee-licence.astro`

Title `Trainee Driving Instructor Licence (Pink Badge): Rules`. H1 `The trainee driving instructor licence (pink badge)`. Sections: what it is and what PDI means (PDI vs trainee vs ADI table); do you need one (optional, alternatives); who can apply; the 40 hours and form ADI 21T; how to apply (online, £140, user ID, about 30 minutes, manager/owner declaration by email); option 1 vs option 2 (table, ADI 21S, extra training declaration, 5-hour rules); rules while you hold it (windscreen, training establishment only, advertising wording, fit and proper); what you can charge for (costs such as insurance and vehicle); changing school; a car as a trainee (GOV.UK does not require a car to be provided; ask what a trainee franchise includes, link to franchise page); when it runs out and second licences; revocation and lost licences; the new mandatory code of practice (declare when applying; trainees must not work independently or suggest they are qualified); keeping records (`/free-for-trainee-instructors/`). 6–8 FAQs.

- [ ] **Step 1:** Write the page.
- [ ] **Step 2:** `npm run build`. Expected: pass.
- [ ] **Step 3:** Commit `feat(guide): trainee driving instructor licence page`.

### Task 5: Pass Plus instructor page

**Files:**
- Create: `src/pages/become-a-driving-instructor/pass-plus-instructor.astro`

Title `How to Become a Pass Plus Instructor: Fees and Steps`. H1 `How to become a Pass Plus instructor`. Sections: what Pass Plus is (6 hours minimum, 6 modules, 5.5 hours driving, assessed throughout, no test); who can teach it (Pass Plus registered ADIs, so trainees cannot); how to register (online service, DVSA user ID, £37 starter pack, £29 refill packs, 6am–11:30pm, passplus@dvsa.gov.uk); how a pupil gets a certificate (training report form, both sign, sent to DVSA Nottingham, about 2 weeks); insurance discounts (not all insurers, up to 2 years on hold, check first); council discounts (Cumbria, Hampshire, Wiltshire, four Scottish councils, all of Wales); pricing your course (GOV.UK says fees vary; a cost-based method using the earnings calculator, no market price claims); running it (a Pass Plus lesson type and a package limited to it, per `/features/lesson-packages/`). 5–6 FAQs.

- [ ] **Step 1:** Write the page.
- [ ] **Step 2:** `npm run build`. Expected: pass.
- [ ] **Step 3:** Commit `feat(guide): Pass Plus instructor page`.

### Task 6: Wire into the section (merge-day edits)

**Files:**
- Modify: `src/data/instructor-guide.ts` (`GUIDE_PAGES`: insert trainee licence after part 3; standards check and Pass Plus after car/insurance; relabel part 3 to `ADI part 3 (instructional ability)`)
- Modify: `src/pages/become-a-driving-instructor/adi-part-3.astro` (title `ADI Part 3: 17 Competencies, Scoring and Pass Rate`, H1 `ADI part 3: the instructional ability test`, licence section cut to a short summary linking to the new page, standards check mention linked)
- Modify: `src/pages/become-a-driving-instructor/index.astro` (links from the trainee licence section, the 4-year line and "After you qualify")
- Modify: `src/pages/become-a-driving-instructor/glossary.astro` (pink badge, PDI, ADI 21T → trainee licence; SC1 and standards check → standards check page, SC1 wording corrected; add a Pass Plus entry)
- Modify: `src/pages/tools/part-3-standards-check-self-assessment.astro` (one link to the standards check guide)
- Modify: `src/pages/free-for-trainee-instructors.astro` (one link to the trainee licence page)

- [ ] **Step 1:** Make the edits.
- [ ] **Step 2:** `npm run build`. Expected: `verify-seo` passes with ≥2 inbound links for each new page and no errors.
- [ ] **Step 3:** `grep -c` the built HTML: each new URL is linked from ≥ 8 pages.
- [ ] **Step 4:** Commit `feat(guide): link the new pages across the section`.

### Task 7: Review and pull request

- [ ] **Step 1:** Word counts (`sed 's/<[^>]*>//g' | wc -w`) meet the Global Constraints; titles ≤ 60 and descriptions 140–160 in the built HTML.
- [ ] **Step 2:** One fresh reviewer checks every fact against the cited GOV.UK pages and product claims against the feature pages.
- [ ] **Step 3:** Push, open the PR with "merge on or after 11 Dec 2026 with John's yes", the post-merge checklist (SEO change log command per page, Notion SEO log, growth report note, request indexing) and the decisions list. Do not merge.
