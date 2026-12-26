# Stage 5 · Design, speed and growth

Teachers can try questions and print the answers before signing in. A shorter subject picker takes new teachers to the first-paper guide. Admins can compare five totals without keeping a new log of individual activity.

## What came from main

This branch started at `9990e74` after #17 and #18, picked up #19, then merged `3461f26` through #22 after saving the earlier work at `bf4f690`. The opening page, sign-in fields, first-time guide and full creation form match main. The sample calculation and links to free exercises moved to [How it works](../../src/app/(marketing)/how-it-works/page.tsx). The previous example asked about a second product without supplying its figures.

The signed-in home, All papers and the paper editor also match main. The earlier edits in `papers/new/page.tsx` and `papers/new/create-form.tsx` were superseded by the guide. No paper templates, curriculum, subject profiles, legal documents, teacher profiles or sharing code were changed. The teacher network stayed off. No new “Make another like this” action was added.

## First paper

[The browser test](../../scripts/first-paper.mjs) times a fresh account from opening its sign-in link to a visible question paper. It includes navigation, screenshots, local compilation, simulated writing and opening the finished paper. It requires the **whole time** to stay below 180 seconds. Only the first route was cold. Scripted times exclude email delivery, live AI and human reading or decision time.

| Route | To submit | Simulated writing and opening | Total |
| --- | ---: | ---: | ---: |
| A2 Business Studies, touch, 390 × 844 | 4.064 s | 4.923 s | 8.987 s |
| GCSE Mathematics, keyboard, 1,440 × 930 | 3.377 s | 3.920 s | 7.297 s |
| AS Software Systems Development, keyboard, 320 × 1,000 | 2.004 s | 3.905 s | 5.909 s |

The phone used touch. The two keyboard runs used the guide and the standard form respectively. All three used reduced motion and separate browser contexts on one local development server.

- Onboarding now recognises searches such as “GCSE maths”, “PE” and “A2 SSD”. After a choice, the list collapses. Teachers can remove a course, add the same subject at another level in one press, or add a different subject. Consent starts unticked.
- The bottom of **Continue** moved from 966 to 793 px on a 390 × 844 phone and from 958 to 717 px at 1,440 × 930. These measurements are from the top of the viewport after choosing one subject. The button used to be below both screens.
- The first two teachers used all five guide steps. In the keyboard check, removing both topics disabled the next step. Restoring them allowed a 10-minute quiz at a cost of one credit. **Write my paper** ended at 541 and 606 px respectively. No scrolling was needed for either final button. Each centre was checked for overlap.
- On the desktop design step the bottom of OK was at 931 px in a 930 px viewport before scrolling. At a laptop's 780 px it was 151 px below the fold. The Back and OK bar now stays at the bottom of the window until the end of the step.
- The third teacher added and removed courses, skipped the guide at 320 × 1,000, checked that zero topics blocked writing, selected one topic and changed the title and duration. The paper showed the edited title and 15 minutes.

## Public subject guides

The [subject list](../../src/app/(marketing)/subjects/page.tsx) links to 40 GCSE and 28 A level guides. The latter have separate AS and A2 exercises. Filters run in the browser. A test delayed scripts until after typing “GCSE maths”. Before the fix all 68 links remained. With the fix the two matching guides appear without retyping.

[96 original exercises](../../src/lib/public-samples) each include a short context, two questions, suggested answers and a prompt for discussion. They use existing units and topics. These are independent written exercises. Teacher review is still needed. The full sample paper remains available.

- [Course tests](../../tests/public-samples.test.ts) check coverage against the available courses, distinct prompts, unit and topic matches, filenames and separation from the signed-in starters. The Irish-medium exercise specifies Irish for its heading, questions, answers and PDF language.
- [Production browser check](../../scripts/check-public.mjs) opened every guide without signing in or running JavaScript. It checked canonical paths, the sitemap and 192 separate A4 downloads. It compared extracted text with the page, including the absence of worked answers from pupil sheets. No download set a cookie or required a redirect. Invalid filenames returned 404.
- All 192 sheets were also rasterised and checked for margins, missing glyphs, blank output and footer collisions. Visual checks included A2 Business, Physics, Moving Image Arts and Gaeilge. 18 automated accessibility scans covered 320, 390 and 1,440 px widths. No violations were reported for the automated WCAG A and AA rules. The opening page, How it works, Subjects, empty results, Business answers and GCSE Mathematics were checked at each width. A separate sweep of six pages at 17 widths between 320 and 1,440 px found no page overflow or clipped navigation and filter labels in 102 checks.

## Mobile speed

A production build of main was compared with a production build of this branch. Lighthouse 13.9.1 ran in local Chromium 156 with mobile emulation, simulated throttling (150 ms round trip, 1,638.4 Kbit/s, 4× CPU slowdown) and a fresh browser per run. Targets are 90 for performance, 95 for accessibility and 95 for SEO. Main is a single measurement on the nine primary pages. The last three columns use medians of three Stage 5 runs. A dash means no new baseline was taken for that extra page.

| Page | Main performance | Stage 5 performance runs | Median | Accessibility | SEO |
| --- | ---: | ---: | ---: | ---: | ---: |
| `/` | 70 | 91 / 100 / 100 | 100 | 100 | 100 |
| `/how-it-works` | 70 | 100 / 100 / 98 | 100 | 100 | 100 |
| `/subjects` | 70 | 100 / 100 / 100 | 100 | 100 | 100 |
| `/pricing` | 70 | 99 / 100 / 100 | 100 | 100 | 100 |
| `/help` | 70 | 99 / 99 / 100 | 99 | 100 | 100 |
| `/subjects/economics` | 70 | 97 / 100 / 100 | 100 | 100 | 100 |
| `/subjects/gcse-mathematics` | 70 | 100 / 92 / 99 | 99 | 100 | 100 |
| `/ccea-business` | 70 | 100 / 100 / 99 | 100 | 100 | 100 |
| `/about` | 70 | 100 / 99 / 98 | 99 | 100 | 100 |
| `/ccea-business/as-1` | — | 100 / 99 / 100 | 100 | 100 | 100 |
| `/ccea-business/as-1/enterprise-and-entrepreneurship` | — | 97 / 100 / 100 | 100 | 100 | 100 |
| `/ccea-business/command-words` | — | 98 / 100 / 100 | 100 | 100 | 100 |
| `/ccea-business/levels-marking` | — | 100 / 99 / 100 | 100 | 100 | 100 |
| `/subjects/gcse-gaeilge` | — | 92 / 99 / 100 | 99 | 100 | 100 |
| `/subjects/french` | — | 100 / 100 / 100 | 100 | 100 | 100 |

The old background kept drawing on idle phones. Small screens, touch devices and reduced motion now use the existing CSS surface without loading WebGL. On a desktop with a fine pointer, the effect responds to movement and stops drawing when settled. Main’s small time steps for pointer motion are retained. [Tests](../../tests/glass.test.ts) cover late loads, preference changes and motion at 20, 30, 60 and 120 frames per second. A browser check counted draws at rest, after pointer movement and after switching to reduced motion.

The 15 performance medians were 99–100. Accessibility medians were 100 and SEO medians were 100. All 45 final runs cleared all three targets. An earlier exploratory test of the long Enterprise and entrepreneurship article on the pre-merge build had returned 84 for performance. It is included in the three-run comparison above.

**Outside the main pages.** A separate diagnostic on the legal pages found that `Disallow: /school` also matches `/school-terms` and `/school-data-agreement`. Both are in the sitemap and both scored 66 for SEO. The robots rule now allows both pages, and a test checks that every page in the sitemap can be crawled.

## Teacher activity

[The report](../../src/app/(app)/admin/activity/page.tsx) requires an onboarded admin. It compares today so far in UTC with the last seven complete days and the seven before those. Each row counts a separate activity. Dividing one row by another would mix different populations.

| Measure | Counts | Limits |
| --- | --- | --- |
| Sign-ups | New accounts | Someone may sign up without finishing onboarding. |
| First papers | Earliest saved version of a ready original per teacher, including bank papers | Excludes failed attempts, shared copies and variants. |
| Downloads | Completed PDF and Word attachment responses for signed-in papers and mark schemes | Repeats count. Public samples, prefetch, HEAD and errors do not. A response cannot confirm that a file was opened. |
| Returns | Distinct teachers per period with a sign-in, session refresh, paper start or edit on a later UTC day than sign-up | Passive visits can be missed. |
| Upgrades | First recorded positive-price Pro contract per account or School contract per organisation | Additional seats and renewals add nothing. This does not establish revenue or active subscriptions. |

[Four totals](../../src/lib/measurement/activity.ts) come from existing records. Removing accounts, papers or sessions can change past counts. No new tracking cookie, external analytics provider, schema or migration is needed.

[Download counting](../../src/lib/measurement/download.ts) is **off by default**. The report says “Off” in that state. Setting `SETWISE_COUNT_DOWNLOADS=on` enables a best-effort increment after delivery. One record per UTC date holds the total across all accounts. It has no teacher, paper, address, URL, browser or content attached. Failed writes do not interrupt a download. Disabled periods and failed writes leave gaps.

[Database fixtures](../../tests/teacher-activity.test.ts) verified these totals on both PGlite and PostgreSQL. Dates, accounts, sessions and contracts were synthetic.

| Period | Sign-ups | First papers | Downloads | Returns | Upgrades |
| --- | ---: | ---: | ---: | ---: | ---: |
| Today | 1 | 1 | 12 | 2 | 1 |
| Last seven complete days | 1 | 1 | 1 | 3 | 0 |
| Prior seven days | 1 | 0 | 1 | 1 | 1 |

The browser independently confirmed two sign-ups, two first papers, two downloads and no returns or upgrades. A visitor went to sign-in and an ordinary teacher went to the dashboard. Neither saw the report.

## Three reviews

1. **Security tester.** The public file handler only accepts known filenames. It never takes a paper ID or reads teacher data. [Export checks](../../tests/download-activity.test.ts) cover failed authorisation, unavailable papers, stale pupil copies and render errors. Only successful attachments reach the counter.
2. **Teacher preparing tomorrow’s lesson.** An early search survives loading, clear returns focus to the search box, and AS and A2 have separate jump links. A teacher can print questions before creating an account and open answers separately.
3. **Head of department.** The sample supplies all the figures needed for a recommendation. The worked calculation and follow-up let a department judge it before signing up. Unmeasured writing-speed promises were removed. The admin report describes what it can and cannot measure.

## Repeating the checks

The [teacher-tools run](../../scripts/teacher-tools.mjs) used the new guide and the active class tab. It covered the bank, swaps, copies, coverage, review, approved files, private exports, marking and quizzes. The quiz was on the board in 3.93 seconds. The question and answer view for each of 96 courses fitted both 390 × 844 and 1,366 × 768. The separate starter check covered 576 distinct questions, 69,120 orders and 345,600 single-question swaps.

The local PostgreSQL 17.12 runs passed 93 resilience and studio tests plus four activity tests on fresh databases. The [CI workflow](../../.github/workflows/ci.yml) records the results for the final revision, including typecheck, lint, Vitest, production build, the separate demo journey, offline evaluation and the check for unexpected schema changes.

Use a local checkout with the CI dummy environment in [the workflow](../../.github/workflows/ci.yml), no live keys, no external database and no teacher network. Browser scripts use Playwright Core, local Chromium and optional `SETWISE_EVIDENCE_DIR`. The public check also needs axe-core and Poppler’s `pdftotext`. No packages were added to the app.

1. Run `node scripts/first-paper.mjs`, `node scripts/demo-journey.mjs` and `SETWISE_CHECK_ALL_BOARDS=true node scripts/teacher-tools.mjs` one at a time. Each starts its own local server.
2. Run `npm run build`, then `PGLITE_DIR=memory:// npm start` with `SETWISE_ALLOW_PGLITE=1`. In a separate terminal using the same isolated environment, run `node scripts/check-public.mjs` against localhost on port 3000.
3. For each path in the mobile table, run `lighthouse http://localhost:3000/PATH --only-categories=performance,accessibility,seo --output=json --output-path=report.json --chrome-flags="--headless=new"` three times. Keep each report under a distinct name. Use the default mobile settings.

No live AI, email delivery, payment, classroom trial or production traffic was tested. Lab results and scripted checks cannot establish how long a real teacher will need on a school network.
