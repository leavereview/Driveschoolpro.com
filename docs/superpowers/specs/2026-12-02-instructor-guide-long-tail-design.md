# Instructor guide: three long-tail pages (design)

Date: 2 December 2026. Approved by John in chat ("Sure. Maximise the seo!").

## Intent

John wants more organic traffic from people training to be driving instructors, because there are many of them
and the searches are easy to rank for. The `/become-a-driving-instructor/` section (8 pages, live 12 to 13 Nov)
already covers the head terms. Search Console (12 to 30 Nov) shows those head terms sit at positions 55 to 90, while
specific queries rank far better (standards check form #10, "what is a pdi" #21, glossary #20). Trainees are also
signing up: 6 of the 10 signups from 9 to 29 Nov chose "trainee", and 3 of them activated.

So we add three pages, each aimed at a cluster of specific searches that Search Console already shows us for and that
no page of ours answers directly. Two of the three serve qualified ADIs, who can pay today.

## Pages

| URL | Main searches (GSC, 12 to 30 Nov) | Reader |
|---|---|---|
| `/become-a-driving-instructor/standards-check/` | adi standards check form (#10), standards check marking sheet, standards check grading, part 3 marking sheet | Qualified ADIs |
| `/become-a-driving-instructor/trainee-licence/` | trainee driving instructor licence (#42), what is a pdi, difference between adi and pdi, do i get a car included as a pdi, pdi advertising rules, adi 21t form | Trainees |
| `/become-a-driving-instructor/pass-plus-instructor/` | how to become a pass plus instructor (6 impressions, #66) | Qualified ADIs |

Each page: one search intent, its own title, H1, meta description, FAQ (FAQPage JSON-LD through the existing layout),
GOV.UK sources, links to the hub and at least two sibling pages, and a product link that is true today.

## Approaches considered

1. **New dedicated pages in the existing guide section (chosen).** Same layout, side navigation and sources pattern as
   the 8 live pages, so Google reads one topical cluster and every guide page links to the new ones through the side nav.
2. **Blog posts.** Faster to write but outside the cluster, with weaker internal linking and a different template. Rejected.
3. **Extend the existing pages instead.** Would restart the 4-week measurement window on pages that are only three
   weeks old and would not give the specific queries a page of their own. Rejected for standards check and Pass Plus;
   partly used for the trainee licence (see below).

## Calls I made (John can reverse)

- **Trainee licence gets its own page, and ADI part 3 stops targeting it.** The part 3 page currently covers the
  licence in depth and has "Trainee Licence" in its title. On the merge date, its title, H1 and side-nav label drop the
  licence, and its licence section shrinks to a short summary that links to the new page, so the two pages do not compete.
- **The standards check page includes a small "will I be called?" trigger checker** (enter your pupils' last 12 months
  of test results, see which of DVSA's 4 triggers you hit). No competitor page has one, it answers a real question,
  and it runs in the browser with nothing stored or sent. Logic lives in `src/utils/standards-check-triggers.ts`, tested.
- **The standards check page reuses the 17 competencies from `src/utils/part3-check.ts`** and links to the existing
  self-assessment tool rather than duplicating it.
- **The layout takes an optional `checked` date,** so the new pages show the date their facts were checked (2 Dec 2026)
  while the 8 existing pages keep 12 Nov.
- **Glossary fix:** the SC1 entry says GOV.UK does not use "SC1", but DVSA's examiner guidance on GOV.UK calls the form
  the SC1. Corrected on the merge date (fixing a wrong fact is exempt from the 4-week rule anyway).

## Constraints

- **4-week rule:** the 8 guide pages, the glossary, the self-assessment tool and `/free-for-trainee-instructors/`
  last changed on 12 or 13 Nov, so they are free from 10 or 11 Dec. Adding the new pages to the side nav and adding links
  edits them, so **the PR merges on or after 11 Dec 2026, with John's yes**. Merging deploys (GitHub Actions).
- Every fact comes from GOV.UK or DVSA's own blog, cited on the page. No competitor claims. No invented figures.
  Fees come from `src/data/instructor-guide.ts` (adds Pass Plus £37 and £29).
- Product statements only repeat what the live feature pages already say (progress tracking on the 27 DVSA skills,
  lesson packages tied to a lesson type, free for trainees).
- England, Scotland and Wales only, as on the rest of the section.
- On merge: log each page in the SEO change log (`enhanced-report.js --log-change`), the Notion SEO log and the growth
  report, per the global and repo rules.

## Success

- All three pages indexed within 2 weeks of the merge.
- By 8 weeks after the merge: impressions on the target queries, and the standards check page in the top 10 for
  "adi standards check form" and "standards check marking sheet".
- Trainee and qualified signups that land on these pages first (signup attribution).

## Left to the builder

Section order within each page, exact wording, FAQ selection (5 to 8 per page, real questions from GSC and People
Also Ask), table layouts.
