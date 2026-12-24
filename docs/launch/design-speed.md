# Stage 5 · Design, speed and growth

Built from main at `9990e74` after #17 and #18. The earlier branch had no Stage 5 changes to bring over. The teacher network stayed off. All accounts and papers used in these checks were made for the test.

## First paper

The original form put both actions below the fold. A new teacher can now search by subject, level or initials, pick one or more courses and start with the first one chosen. Their suggested quiz shows the subject, unit, topics, marks, minutes and credit cost. “Change paper settings” opens the same controls used in the regular editor. Nothing is written until the teacher asks for it. The agreement still needs an explicit tick.

The table gives the bottom edge of each button in CSS pixels, measured from the top of the viewport after selection. The [browser check](../../scripts/first-paper.mjs) also checks the centre of each button for overlap. All four checks failed on main and passed here.

| Viewport | Continue on main | Continue now | Write on main | Write now |
| --- | ---: | ---: | ---: | ---: |
| 390 × 844 | 966 | 781 | 1,297 | 587 |
| 1,440 × 930 | 958 | 709 | 980 | 560 |

The clock starts when the teacher opens the local sign-in link. It stops when the question paper is visible. This includes the simulated writing, routing, local compilation and screenshot time. The whole interval must be under 180 seconds, so even the upper bound with writing included meets the target.

| New teacher | To submit | Writing and opening | Total |
| --- | ---: | ---: | ---: |
| Business Studies A2, touch, 390 × 844 | 2.899 s | 5.476 s | 8.375 s |
| Mathematics GCSE, keyboard, 1,440 × 930 | 1.479 s | 3.909 s | 5.388 s |
| Software Systems Development AS, keyboard, 320 × 1,000 | 2.079 s | 4.037 s | 6.116 s |

The third teacher added and removed a subject, added another, cleared the topics, checked that writing was disabled, then chose one topic and changed the title and time. The final paper showed the new title and 15 minutes. All three journeys used fresh browser contexts on one local development server with reduced motion. Only the first visit had cold routes. These scripted observations exclude email delivery, human reading and decision time and live AI. They cannot predict a teacher’s actual completion time.

## Mobile baseline

Production build of main, local Chromium, Lighthouse mobile with simulated throttling. The home page, subject list, pricing, help, economics, GCSE mathematics, A level business and about each scored 70 for performance, 100 for accessibility and 100 for SEO. The glass background kept the graphics thread drawing even when idle. On small screens, touch devices and reduced motion, the existing CSS surface now works without starting WebGL. On a desktop with a fine pointer, the effect settles after interaction and releases resources on exit. [Regression checks](../../tests/glass.test.ts) cover preference changes, late loads and pointer movement at 20 to 120 frames per second.
