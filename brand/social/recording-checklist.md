# DriveSchoolPro ad recordings checklist

Seeded from the 11 Nov 2026 HTML checklist (archive/comedy-ad-pilots/recording-checklist.html). Tick items off as you go by changing `[ ]` to `[x]`. The planner appends dated "Filming suggestions" sections at the bottom.

## Before you start

- Phone on the **same Wi-Fi** as the Mac. Mac stays awake.
- Demo logins use the shared demo credentials (kept in the local demo notes, not in this repo).
- First visit: tap **Essential Only** on the cookie banner. On the instructor side, close the "Get the app" card.
- Screen recording: Control Centre, then record. Turn on **Do Not Disturb** first.
- Pause for half a second before each tap. Don't rush, because we trim afterwards.
- If a page won't load, the Mac's Wi-Fi address may have changed. Tell Claude and it will restart the server.

## App recordings (phone, upright)

- [ ] **1. Pupil books and pays by card** (`pay-now.mov`)
  - URL: `http://<mac-ip>:3001/portal/ace-driving-school/login`, login `ellie.morgan@example.com`
  1. Sign in (email, Continue, demo credentials, Sign In).
  2. **Book** tab, tap **Tom**, **Fri 13**, **12:15**.
  3. (Optional) add a pickup address, then **Continue to Payment**.
  4. Test card `4242 4242 4242 4242`, expiry `12/34`, CVC `123`.
  5. Scroll, **Pay Now**, hold on "Lesson Booked!" for 2 s.
  - Before each extra take, ask Claude to "reset the demo", which frees the Fri 13 slot again.
- [ ] **2. Instructor's busy week** (`diary.mov`)
  - URL: `http://<mac-ip>:3001/login`, login `tom.harrison@example.com`
  1. **Calendar** tab, **Day**, swipe or tap through the day strip (6 to 7 lessons a day).
  2. On Thursday, open **Amelia Hughes 16:00**, **Reschedule**, move it to the 12:00 to 14:00 gap.
  - There's no drag on a phone. For the drag shot, use the Mac: Chrome full-width, Calendar, Week, drag Thu Amelia Hughes 16:00 up to about 12:30. Record with Cmd+Shift+5 and press **Cancel** at the confirm box.
- [ ] **3. DVSA progress moves** (`dvsa-tick.mov` and `dvsa-pupil.mov`)
  1. As Tom: Students, **Ellie Morgan**, **Progress** tab, expand **Road Types**, tap the rightmost (level 5) bar on **Town driving**.
  2. Then as Ellie (log in as in recording 1): Home, **Progress**. She's now on 63% (was 59%).
  - Tip: record Ellie's Progress page once before Tom's tap too, so we can cut 59% to 63%.
- [ ] **4. Everyone's paid** (`money.mov`)
  - URL: `http://<mac-ip>:3001/login`, login `admin@example.com`
  1. **Money** tab, **Who owes me**.
  2. Hold on **Outstanding £0.00 / Overdue £0.00** for 3 s, then scroll Recent Payments slowly.
- [ ] **5. Quick booking** (`quickbook.mov`)
  - Login `tom.harrison@example.com`
  1. **Calendar**, **Day**, **Sat 14**, tap "17:00 book".
  2. Tap **Ellie Morgan** (Recent Pupils), **Book Lesson**, hold on "Lesson booked".

## Car clips (parked, engine off, 3 takes each)

4K 30fps, phone upright on the dashboard at eye height. Hold still for 3 s before and after each take. No number plates or passers-by. Underplay it: subtle is funnier.

- [ ] **Deadpan** (`react-deadpan`): look out of the windscreen, slowly turn to stare at camera, blank face, hold for 3 s.
- [ ] **Sigh** (`react-sigh`): read your phone, long tired sigh, close your eyes.
- [ ] **Tiny fist pump** (`react-fistpump`): glance at phone, small surprise, restrained fist pump.
- [ ] **Eye roll** (`react-eyeroll`): phone "buzzes", glance, slow eye roll to camera.
- [ ] **Phone toss** (`react-toss`): hands only, filmed from the passenger side: thumb hovers, drop the phone onto the seat.
- [ ] **Details** (`detail-lplate`, `detail-dualpedal`, `detail-phonebuzz`, `detail-coffee`): L-plate going on, dual-control pedal (slow tilt), phone vibrating face-down on the seat, coffee in the cup holder (slow push-in).
- [ ] **Paper diary prop** (`prop-diary`): coffee rings, crossed-out made-up names, "PAID??" in the margin. Slow flick-through: top-down shot, then angled.

## Sounds (15 to 20 s each, phone close, quiet)

- [ ] **Indicator tick** (`sfx-indicator`): phone right by the dashboard.
- [ ] **Door shut** (`sfx-door`): from inside the car.
- [ ] **Handbrake and seatbelt** (`sfx-handbrake`, `sfx-seatbelt`).
- [ ] **L-plate magnet slap** (`sfx-lplate`).

## Optional

- [ ] **Founder piece to camera** (`founder-ptc`): about 20 s, no script: who you are, why you built DriveSchoolPro, one thing it saves instructors from. 3 takes.
- [ ] **Instructor friends**: 10 s, upright: "Best excuse a pupil's given me for not paying is...". Get a text back saying they're OK with it being used in ads.

## When you're done

AirDrop everything to the Mac and put it in `~/Projects-code/reference/driveschoolpro/DSP-social-videos/`. Rough names are fine. The social autopost job mirrors that folder to the box nightly and uses new clips from it.

## Filming suggestions 2026-11-12

- [ ] Frosty-morning clip, about 20 seconds: John clearing the windscreen and mirrors before a lesson, saying one winter tip to camera.
- [ ] Phone-on-dashboard shot, about 15 seconds: ticking skills on the DVSA record at the kerb after a lesson, demo data only.
- [ ] Two quick sound effects, about 10 seconds each: handbrake and an L-plate magnet slap, for the comedy ads.

## Filming suggestions 2026-11-19

- [ ] A 15 s acted skit with John's daughter as the pupil saying 'Sorry, I forgot it was today', for a reminders Laugh post (the index has no reminders skit).
- [ ] A 20 s real clip at the kerb on a frosty morning: demisting and wiping the windscreen before a lesson, for winter Useful posts.
- [ ] A 10 s screen recording, demo data only, of a pupil paying from a pay link on their phone, for a getting-paid Show post.

## Filming suggestions 2026-11-19

- [ ] A 15 s acted skit with John's daughter as the pupil saying 'Sorry, I forgot it was today', for a reminders Laugh post (the index has no reminders skit).
- [ ] A 20 s real clip at the kerb on a frosty morning: demisting and wiping the windscreen before a lesson, for winter Useful posts.
- [ ] A 10 s screen recording, demo data only, of a pupil paying from a pay link on their phone, for a getting-paid Show post.

## Filming suggestions 2026-12-03

- [ ] Acted skit with your daughter, parked outside the house: she swears she was never told about the lesson, then finds the reminder email on her phone. About 15 seconds, captions burned in like s16.
- [ ] Phone screen recording on demo data: open the Today view, tap a lesson card and hold on the AI briefing for a few seconds. About 15 seconds, no real pupil names. Nothing for briefings or reminders has been filmed on the phone yet.
- [ ] On the drive on a frosty morning: scraping the windscreen, demisting and wiping the lights before a lesson, with natural sound. About 20 seconds, for winter Useful posts.

## Filming suggestions 2026-12-10

- [ ] Daughter skit, 15 to 20 s, at home in the evening: she sends a run of 'what time tomorrow?' and 'how many lessons have I got left?' texts from the sofa while John's phone buzzes on the dinner table. Acted, captions burned in like s17, with a pupil-app home screen payoff to add later.
- [ ] Parked car on a December evening, 20 to 30 s, engine off: John cleans the lights and the screen, switches between dipped and main beam, and does a piece to camera on the first lesson after dark. For winter Useful posts; there is no night footage in the library yet.
- [ ] Over-the-shoulder phone shot at the kerb, 10 to 15 s, parked: John opens the Today view on the demo account, reads a lesson briefing, then knocks on the door. A real-footage Show clip for briefings, to replace the screen-recording-only demos.

## Filming suggestions 2026-12-17

- [ ] Pupil-app skit (about 15 s): John's daughter as the pupil, typing four quick questions on her phone in the car, while John waits with a flask. Fits the nine-at-night joke and the skits that did best.
- [ ] Screen recording of a lesson block counting down in the app with demo data (about 15 s): buy a block, book a lesson, balance drops by one. We have no lesson-packages clip.
- [ ] Frosty-morning routine in John's car (about 20 s): clearing the windows, demisting, wiping the lights, then the pupil saying it out loud. A real winter tip clip for Useful and Show slots.

## Filming suggestions 2026-12-24

- [ ] John in the car, 20 seconds to camera: the first thing he checks before a pupil's first lesson in the dark, filmed at dusk, for a winter Useful tip.
- [ ] Phone screen recording, 15 seconds, of the lesson briefing appearing before a lesson with demo data, for a Show clip.
- [ ] A short acted skit with his daughter, about 15 seconds, of a pupil booking a test they are not ready for, for a Laugh slot.

## Filming suggestions 2026-12-31

- [ ] John in the car, 20 to 30 seconds, a deadpan 'which pupil is this?' pause at the kerb, checking his phone notes. It would be a skit for the briefings joke.
- [ ] A 15 second phone screen recording of a pupil paying an invoice from a pay link, with demo data only.
- [ ] A 30 second talking head from the driver's seat on one January tip, such as a cold-morning start-up routine before the first lesson.
