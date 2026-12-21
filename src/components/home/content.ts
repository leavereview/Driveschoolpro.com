/**
 * Facts shared by the homepage sections (src/components/home/*).
 * Built 18 Dec 2026 for the homepage rework that follows the 17 Dec design audit.
 */

/** The hero's clip and its still. The still is the first screen's largest image, so the page preloads it. */
export const HERO_CLIP = {
  src: '/videos/home/book-a-lesson.mp4',
  poster: '/images/marketing/home-book-a-lesson-poster.webp',
  alt: 'Booking a lesson on a phone: a tap on 16:30 in the diary, a booking form filled in for Ellie Morgan, then “Lesson booked”.',
  phone: 'your',
  title: 'Booking a lesson',
  steps: [
    { at: 0, label: 'Tap a free time' },
    { at: 2.4, label: 'Pick your pupil' },
    { at: 5.07, label: "Booked, and they're emailed" },
  ],
} as const;

export const STORE_LINKS = {
  apple: 'https://apps.apple.com/gb/app/driveschoolpro/id6787402547',
  google: 'https://play.google.com/store/apps/details?id=com.driveschoolpro.app',
} as const;

/** The 1-minute demo (on YouTube since 13 Dec 2026). */
export const DEMO_VIDEO = {
  src: '/videos/driveschoolpro-demo.mp4',
  poster: '/images/marketing/driveschoolpro-demo-poster.webp',
  youtube: 'https://youtu.be/rY5IlQ3_M64',
  label:
    'A one-minute demo of DriveSchoolPro with a voice-over and captions: the diary, booking with clash checks, importing pupils, ticking off DVSA skills, the pupil app and who owes you what. The full voice-over is in the transcript.',
  /** The voice-over, word for word. */
  transcript: [
    'If you teach people to drive, your evenings go on the diary, messages and chasing payments. DriveSchoolPro puts all of it in one app.',
    'Bring your pupils across from a spreadsheet, or straight from Total Drive or MyDriveTime. Booked lessons and prepaid hours come too.',
    'Book a lesson in a few taps. Every booking is checked for clashes, so you never double-book yourself or the car.',
    'Need to move one? Pick a new time, and your pupil gets the update by email, plus a reminder the day before every lesson.',
    'After the lesson, tick off what you covered against the twenty-seven DVSA skills. Before the next one, a short briefing shows where they’re up to.',
    'Pupils get their own app. They see their lessons and their progress, and they can pay you by card.',
    'And you can always see who owes you what. DriveSchoolPro is free to start, with every feature and no card needed. Sign up at drive school pro dot com.',
  ],
} as const;

/** VideoObject schema for the demo. Goes in the <head> of the page that carries the demo link. */
export const DEMO_VIDEO_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'VideoObject',
  name: 'DriveSchoolPro: driving instructor software, 1-minute demo',
  description:
    'A one-minute tour of DriveSchoolPro: diary, booking with clash checks, importing pupils, DVSA skills tracking, the pupil app and who owes you what.',
  thumbnailUrl: 'https://driveschoolpro.com/images/marketing/driveschoolpro-demo-poster.webp',
  uploadDate: '2026-12-13',
  duration: 'PT1M8S',
  contentUrl: 'https://driveschoolpro.com/videos/driveschoolpro-demo.mp4',
  embedUrl: 'https://www.youtube.com/embed/rY5IlQ3_M64',
};
