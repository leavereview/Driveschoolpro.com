# Prompt: file the expenses/mileage and accountant-export issues in the app repo

Paste everything below the line into Claude Code, run from a checkout of `leavereview/driveschoolpro`.

---

File two GitHub issues in this repo (`leavereview/driveschoolpro`) and add them to the current sprint. The drafts are at the bottom of this message. They were written from the marketing site's competitor research, without access to this codebase, so check them against the code before filing.

**Background:** sole traders with income over £30,000 start Making Tax Digital for Income Tax on 6 April 2027, and our paid plans start on 1 April 2027. Total Drive, MyDriveTime and GoRoadie Pro list expenses and/or mileage and a route into accounting software. We only have an income CSV. These two issues close that gap without making us MTD software.

## Steps

1. **Find the current sprint.** Look for how this repo tracks sprints: an open milestone, a GitHub Project with an iteration field, or a sprint label. Check `CLAUDE.md`, `docs/`, recent issues and `gh api repos/leavereview/driveschoolpro/milestones?state=open`. If it's a Project iteration, use the REST Projects API if you can. If you can't tell which sprint is current, or can't add to it, stop and ask me. Don't guess.
2. **Check for duplicates.** Search open and closed issues for expenses, mileage, receipts, MTD, Making Tax Digital and income export. If one already covers part of this, tell me and suggest whether to update it or file new.
3. **Check the drafts against the code, then fix them.** Keep the scope and acceptance criteria. Correct anything the code contradicts:
   - Where Income Export lives today, and its exact columns, roles and file format. Issue 2 says the income CSV must stay byte-for-byte unchanged.
   - The vehicle model (expenses and trips link to a vehicle), the roles model (owner, admin, instructor), how demo data is flagged, and the PostHog event naming convention.
   - File storage: what was used for the removed pupil document uploads, and why they were removed. Add what you find under "Decisions needed" in issue 1. Don't decide it.
   - Plan gating: confirm the Free plan has every feature, so expenses and mileage should too.
   - Add a short "Where this touches the code" section to each issue, naming real files and models. Don't invent any.
4. **Match the repo's conventions.** Use its issue template, labels, size labels and title style if it has them. Don't create new labels without asking me.
5. **File issue 1, then issue 2.** In issue 2, write "Depends on #<issue 1 number>". Add both to the current sprint.
6. **Report back** with both issue links, the sprint they went into, and a list of every change you made to the drafts and why.

## Don't

- Don't start building either feature, open a branch or open a PR. Only file the issues.
- Don't add HMRC submission, bank feeds, direct accounting sync or tax calculations. They're out of scope on purpose.
- Don't use "MTD ready" or "MTD compatible" anywhere, including UI copy in the issues.
- Don't drop the marketing-site follow-ups. They live in `leavereview/Driveschoolpro.com` (`docs/issue-drafts/2026-12-02-mtd-expenses-mileage-export.md`), and that repo's pages change only after each feature ships.

## The drafts

### Issue 1: Expenses with receipt photos, and a mileage log

**Size:** M to L · **Target:** live before 1 April 2027 · **Depends on:** nothing

### Problem

Instructors keep their expenses and mileage in a second app, a spreadsheet or a shoebox, because
DSP only holds the income side. From April 2027 most of them need digital records of both for MTD.
Three UK competitors already cover this inside their diary app.

### What to build

**Expenses**
- Add an expense: date, amount (GBP), category, supplier (optional), note (optional), vehicle
  (optional, picks from the org's existing vehicles), receipt photo or PDF (optional).
- Categories match HMRC's self-employment expense headings, so the export lines up with what MTD
  software asks for. Use HMRC's labels, worded plainly in the UI, e.g.:
  - Car, van and travel (fuel, insurance, repairs, servicing, road tax, parking, dual controls fitting)
  - Rent, rates, power and insurance (non-vehicle)
  - Repairs and maintenance (non-vehicle)
  - Phone, office and stationery (includes software subscriptions)
  - Advertising and marketing
  - Training and professional fees (ADI registration, CPD, check tests, accountant)
  - Interest and bank and credit card charges (includes card processing fees)
  - Franchise fees (map to "other" in the export; ADIs ask for this one by name)
  - Other allowable expenses
  - Check the current HMRC list before building. Don't invent categories that don't map to one.
- Edit and delete. Deleting asks for confirmation.
- List view: filter by date range, category and vehicle; totals for the filtered set.
- Receipt photo from the phone camera or photo library on mobile; file upload on web.
- Who: owner and admins see all expenses. An instructor sees and adds only their own. Same
  roles as the existing income export (owner/admin only for org-wide views).

**Mileage**
- Add a trip: date, vehicle, miles (or start and end odometer, which work out the miles),
  purpose (free text, optional).
- Quick add on the day's diary screen ("Log today's miles") so it fits the end-of-day routine.
  Pre-fill the vehicle from that day's lessons.
- Totals per vehicle, per tax year (6 April to 5 April).
- **Don't calculate a mileage allowance or pick a tax method.** Many ADIs claim actual car costs
  (dual-control cars), and once they do they can't switch that car to the 45p/25p rate. Record the
  miles; the instructor or their accountant decides how to claim. One line of help text saying so,
  linking to GOV.UK simplified expenses.

### Decisions needed before building

1. **Receipt storage.** Pupil document uploads were removed earlier (see changelog). Confirm storage
   limits, file size cap and retention. HMRC expects records to be kept for at least 5 years after
   the 31 January filing deadline. Deleting an org must still delete its receipts.
2. **Plan gating.** Free plan has every feature today. Keep expenses and mileage on Free too, or
   it contradicts the "every feature" wording on /pricing/ and /about/facts/.
3. **Business mileage only.** Do we let people log personal miles to get a business-use
   percentage? Recommendation: no, business miles only, for v1.

### Acceptance criteria

- [ ] An instructor can add an expense with a receipt photo from the phone in under 30 seconds.
- [ ] An instructor can log a day's miles from the diary screen.
- [ ] Categories map one-to-one to HMRC self-employment expense headings (documented in code).
- [ ] Role rules: instructors see only their own; owner/admin see all.
- [ ] Totals by tax year are right across the 5/6 April boundary.
- [ ] No tax calculation, allowance figure or "MTD ready" wording appears in the app.
- [ ] Demo data includes a few expenses and trips, flagged like the rest of demo data.
- [ ] PostHog events: `expense_created`, `mileage_logged` (with `source: diary | expenses`).

---

### Issue 2: Income and expenses export for accountants and MTD software

**Size:** S to M · **Target:** with or straight after issue 1 · **Depends on:** issue 1

### Problem

The current Income Export (Settings > Income Export) gives one row per payment or refund, with
monthly totals. Instructors still have to merge it by hand with their expenses before their
accountant or their MTD software can use it. Competitors offer a CSV of income and expenses, and
Total Drive and MyDriveTime also sync to Xero and similar.

### What to build

- Extend Income Export into **"Export for your accountant"** with three files, for a tax year
  or chosen dates:
  1. **Income** (unchanged format, so nothing that reads it today breaks).
  2. **Expenses:** date, category (HMRC heading), supplier, description, amount, vehicle,
     receipt (yes/no), plus a link to the receipt for the logged-in user.
  3. **Mileage:** date, vehicle, miles, purpose; per-vehicle totals.
- A **summary** sheet or CSV with totals for income and for each expense heading, by quarter,
  using the MTD quarters (6 Apr–5 Jul, 6 Jul–5 Oct, 6 Oct–5 Jan, 6 Jan–5 Apr). These are the
  figures a quarterly update asks for.
- Optional: a zip of receipt files for the chosen period.
- Column names and date/amount formats chosen so the common bridging tools and the Xero /
  FreeAgent / QuickBooks bank-statement or bill imports accept them without editing. Test the
  import into at least two of them before release, and note which in the PR.
- Owner/admin only (same as today). An instructor in a multi-instructor school can export their
  own expenses and mileage.

### Acceptance criteria

- [ ] Existing Income CSV is byte-for-byte unchanged for the same inputs.
- [ ] Quarter totals match the sum of rows, including refunds and the 5/6 boundary dates.
- [ ] Import tested into at least two named tools; the result is in the PR.
- [ ] Help text says: "This is a record for your accountant or your MTD software. DriveSchoolPro
      doesn't send anything to HMRC."
- [ ] PostHog event: `accountant_export_downloaded` (with which files were included).

---
