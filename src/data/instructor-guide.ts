/**
 * Shared data for the /become-a-driving-instructor/ guide section (issue #85).
 * Every fee and rule here was checked against GOV.UK on 12 November 2026.
 * When DVSA changes a fee, change it here once: pages read from this file.
 */
export const CHECKED = '2026-11-12';
export const CHECKED_LABEL = '12 November 2026';

export const FEES = {
  part1: 81,
  part2: 111,
  part3: 111,
  traineeLicence: 140,
  firstCertificate: 300,
  renewal: 300,
  dbs: 5.4,
  dbsPostOffice: 12,
  /** Pass Plus registration (starter pack) and refill pack, from GOV.UK's ADI fees page, checked 2 December 2026. */
  passPlusStarter: 37,
  passPlusRefill: 29,
} as const;

/** Official fees excluding the optional trainee licence and DBS check. */
export const FEES_CORE = FEES.part1 + FEES.part2 + FEES.part3 + FEES.firstCertificate; // 603
export const FEES_WITH_TRAINEE = FEES_CORE + FEES.traineeLicence; // 743

export interface GuidePage {
  href: string;
  label: string;
  blurb: string;
}

export const GUIDE_PAGES: GuidePage[] = [
  { href: '/become-a-driving-instructor/', label: 'How to become a driving instructor', blurb: 'The full route, costs and timeline.' },
  { href: '/become-a-driving-instructor/earnings/', label: 'How much driving instructors earn', blurb: 'Income, costs and tax, with a worked method.' },
  { href: '/become-a-driving-instructor/adi-part-1/', label: 'ADI part 1 (theory and hazard perception)', blurb: 'What is in it and how to revise.' },
  { href: '/become-a-driving-instructor/adi-part-2/', label: 'ADI part 2 (driving ability)', blurb: 'What the test involves and how it is marked.' },
  { href: '/become-a-driving-instructor/adi-test-dates/', label: 'Getting an ADI test date', blurb: 'Book to hold, changing centre and rebooking.' },
  { href: '/become-a-driving-instructor/2-year-rule/', label: 'The 2-year rule (calculator)', blurb: 'Work out your qualifying deadline.' },
  { href: '/become-a-driving-instructor/trainee-licence/', label: 'Trainee licence (pink badge)', blurb: 'The 40 hours, option 1 or 2, and the rules.' },
  { href: '/become-a-driving-instructor/adi-part-3/', label: 'ADI part 3 and the trainee licence', blurb: 'The 17 competencies, 40 hours and the pass rate.' },
  { href: '/become-a-driving-instructor/failed-adi-part-3/', label: 'Failed ADI part 3', blurb: 'Reading your report and planning the next attempt.' },
  { href: '/become-a-driving-instructor/franchise-or-independent/', label: 'Franchise or independent', blurb: 'What to ask before you sign.' },
  { href: '/become-a-driving-instructor/car-dual-controls-insurance/', label: 'Car, dual controls and insurance', blurb: 'Test car rules and what to ask your insurer.' },
  { href: '/become-a-driving-instructor/standards-check/', label: 'ADI standards check', blurb: 'The triggers, the marking sheet and the grades.' },
  { href: '/become-a-driving-instructor/pass-plus-instructor/', label: 'Becoming a Pass Plus instructor', blurb: 'Registering, running the course and pricing it.' },
  { href: '/become-a-driving-instructor/glossary/', label: 'Glossary', blurb: 'PDI, ADI, ORDIT, pink badge, SC1 and more.' },
];

/** Free tools listed in the guide's side navigation on every page. */
export const GUIDE_TOOLS: { href: string; label: string }[] = [
  { href: '/tools/driving-instructor-earnings-calculator/', label: 'Driving instructor earnings calculator' },
  { href: '/tools/part-3-standards-check-self-assessment/', label: 'Part 3 and standards check self-assessment' },
  { href: '/tools/adi-income-tax-calculator/', label: 'ADI income and tax estimator' },
];

export interface Source {
  label: string;
  href: string;
  note?: string;
}

/** GOV.UK pages reused across the section. */
export const GOVUK = {
  route: { label: 'Become a driving instructor (GOV.UK)', href: 'https://www.gov.uk/become-a-driving-instructor' },
  register: { label: 'Approved driving instructor (ADI) register guide (GOV.UK)', href: 'https://www.gov.uk/government/publications/whats-involved-in-being-a-driving-instructor/approved-driving-instructor-adi-register-guide' },
  dbs: { label: 'Get a criminal record check to become a driving instructor (GOV.UK)', href: 'https://www.gov.uk/criminal-record-check-become-driving-instructor' },
  training: { label: 'Find driving instructor training (GOV.UK)', href: 'https://www.gov.uk/find-driving-instructor-training' },
  part1: { label: 'ADI part 1 test (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test' },
  part1Mcq: { label: 'ADI part 1: multiple-choice questions (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test/multiple-choice-questions' },
  part1Hpt: { label: 'ADI part 1: hazard perception test (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test/hazard-perception-test' },
  part1Pass: { label: 'ADI part 1: pass mark and test result (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test/pass-mark-and-result' },
  part1Revision: { label: 'ADI part 1: revision and practice (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test/revision-practice' },
  part1Take: { label: 'ADI part 1: what to take to your test (GOV.UK)', href: 'https://www.gov.uk/adi-part-1-test/what-to-take' },
  part2: { label: 'ADI part 2 test (GOV.UK)', href: 'https://www.gov.uk/adi-part-2-test' },
  part2What: { label: 'ADI part 2: what happens during the test (GOV.UK)', href: 'https://www.gov.uk/adi-part-2-test/what-happens-during-test' },
  part2Car: { label: 'ADI part 2: rules for the car you use (GOV.UK)', href: 'https://www.gov.uk/adi-part-2-test/car-rules' },
  part2Faults: { label: 'ADI part 2: faults and test result (GOV.UK)', href: 'https://www.gov.uk/adi-part-2-test/faults-test-result' },
  part3: { label: 'ADI part 3 test (GOV.UK)', href: 'https://www.gov.uk/adi-part-3-test' },
  part3What: { label: 'ADI part 3: what happens during the test (GOV.UK)', href: 'https://www.gov.uk/adi-part-3-test/what-happens-during-test' },
  part3Result: { label: 'ADI part 3: test result (GOV.UK)', href: 'https://www.gov.uk/adi-part-3-test/test-result' },
  part3Car: { label: 'ADI part 3: rules for the car you use (GOV.UK)', href: 'https://www.gov.uk/adi-part-3-test/car-rules' },
  trainee: { label: 'Trainee driving instructor licence: the rules (GOV.UK)', href: 'https://www.gov.uk/trainee-driving-instructor-licence-the-rules' },
  apply1st: { label: 'Register for your first ADI certificate (GOV.UK)', href: 'https://www.gov.uk/apply-first-approved-driving-instructor-adi-badge' },
  standardsCheck: { label: 'ADI standards check (GOV.UK)', href: 'https://www.gov.uk/adi-standards-check' },
  standardsGrade: { label: 'ADI standards check: your result (GOV.UK)', href: 'https://www.gov.uk/adi-standards-check/your-standards-check-grade' },
  ordit: { label: 'Become a driving instructor (ORDIT) trainer (GOV.UK)', href: 'https://www.gov.uk/guidance/become-a-driving-instructor-ordit-trainer' },
  selfEmployed: { label: 'Set up as self-employed (GOV.UK)', href: 'https://www.gov.uk/set-up-self-employed' },
  nationalStandard: { label: 'National standard for driver and rider training (GOV.UK)', href: 'https://www.gov.uk/government/publications/national-standard-for-driver-and-rider-training' },
  stats: { label: 'ADI qualifying test data, tables DRT511A, DRT521A and DRT521C (GOV.UK)', href: 'https://www.gov.uk/government/statistical-data-sets/approved-driving-instructor-adi-qualifying-test-data' },
  careers: { label: 'Driving instructor job profile (National Careers Service)', href: 'https://nationalcareers.service.gov.uk/job-profiles/driving-instructor' },
  // Added 2 December 2026 for the standards check, trainee licence and Pass Plus pages.
  standardsBook: { label: 'ADI standards check: book your check (GOV.UK)', href: 'https://www.gov.uk/adi-standards-check/book-adi-standards-check' },
  standardsTake: { label: 'ADI standards check: what to take (GOV.UK)', href: 'https://www.gov.uk/adi-standards-check/what-to-take-to-your-standards-check' },
  standardsWhat: { label: 'ADI standards check: what happens at the check (GOV.UK)', href: 'https://www.gov.uk/adi-standards-check/what-happens-at-the-standards-check' },
  standardsForm: { label: 'ADI standards check: marking sheet (GOV.UK)', href: 'https://www.gov.uk/government/publications/adi-standards-check-form-example' },
  standardsTriggers: { label: 'ADI standards check: indicators and triggers (GOV.UK)', href: 'https://www.gov.uk/government/publications/approved-driving-instructor-adi-standards-check-indicators-and-triggers/approved-driving-instructor-adi-standards-check-indicators-and-triggers' },
  standardsExaminer: { label: 'Examiner guidance: the standards check (GOV.UK)', href: 'https://www.gov.uk/guidance/guidance-for-driving-examiners-carrying-out-instructor-tests-and-checks/4-the-test-of-continued-ability-to-instruct-standards-check' },
  testDataReport: { label: 'Request your ADI driving test data report (GOV.UK)', href: 'https://www.gov.uk/guidance/request-your-approved-driving-instructor-adi-driving-test-data-report' },
  traineeOptions: { label: 'Trainee licence: options when you apply (GOV.UK)', href: 'https://www.gov.uk/trainee-driving-instructor-licence-the-rules/options-when-you-apply-for-a-trainee-licence' },
  traineeUse: { label: 'Trainee licence: rules for using it (GOV.UK)', href: 'https://www.gov.uk/trainee-driving-instructor-licence-the-rules/rules-for-using-your-trainee-licence' },
  traineeExpiry: { label: 'Trainee licence: when it runs out (GOV.UK)', href: 'https://www.gov.uk/trainee-driving-instructor-licence-the-rules/when-your-trainee-licence-runs-out' },
  traineeApply: { label: 'Apply for a trainee driving instructor licence (GOV.UK)', href: 'https://www.gov.uk/apply-for-a-trainee-driving-instructor-licence' },
  adi21t: { label: 'Form ADI 21T: instructor training declaration (GOV.UK)', href: 'https://www.gov.uk/government/publications/trainee-driving-instructor-training-declaration' },
  adi21s: { label: 'Form ADI 21S: trainee supervision record (GOV.UK)', href: 'https://www.gov.uk/government/publications/trainee-driving-instructor-supervision-record' },
  codeOfPractice: { label: 'Driving instructor code of practice (effective date to be confirmed) (GOV.UK)', href: 'https://www.gov.uk/government/publications/driving-instructor-code-of-practice/driving-instructor-code-of-practice-effective-date-to-be-confirmed' },
  passPlus: { label: 'Pass Plus (GOV.UK)', href: 'https://www.gov.uk/pass-plus' },
  passPlusHow: { label: 'Pass Plus: how the training works (GOV.UK)', href: 'https://www.gov.uk/pass-plus/how-pass-plus-training-works' },
  passPlusCert: { label: 'Pass Plus: apply for a certificate (GOV.UK)', href: 'https://www.gov.uk/pass-plus/apply-for-a-pass-plus-certificate' },
  passPlusCouncils: { label: 'Pass Plus: local councils offering discounts (GOV.UK)', href: 'https://www.gov.uk/pass-plus/local-councils-offering-discounts' },
  passPlusInsurance: { label: 'Pass Plus: car insurance discounts (GOV.UK)', href: 'https://www.gov.uk/pass-plus/car-insurance-discounts' },
  passPlusRegister: { label: 'Register to teach Pass Plus and order refill packs (GOV.UK)', href: 'https://www.gov.uk/pass-plus-approved-driving-instructor-services' },
  fees: { label: 'Approved driving instructor (ADI) fees (GOV.UK)', href: 'https://www.gov.uk/approved-driving-instructor-adi-fees' },
  despatchAdiServices: { label: 'DVSA blog: the current performance of our ADI services (15 September 2026)', href: 'https://despatch.blog.gov.uk/2026/09/15/sharing-the-current-performance-of-our-adi-services-and-what-were-doing-about-it/' },
  despatchTop5: { label: 'DVSA blog: top 5 reasons ADIs fail their standards check (21 August 2017)', href: 'https://despatch.blog.gov.uk/2017/08/21/top-5-reasons-adis-fail-their-standards-check/' },
} as const satisfies Record<string, Source>;
