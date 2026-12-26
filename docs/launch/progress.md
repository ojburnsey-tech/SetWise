# SetAndMark launch checks

Read this first on resuming. Each active stage has its own draft pull request based on the latest main when the branch is created. The founder reassigned Stage 3 to a separate contributor. No curriculum or subject profile files are in scope here. A tick means there is evidence here or in the linked record. Live services, classroom quality and teacher approval need their own evidence. No merge or deployment is part of this work.

## Starting point

- [x] Read the six-stage mission, AGENTS.md, README, app, migrations, [previous review](../hardening.md), [writer comparison](../evaluation.md) and [recovery procedure](../recovery.md).
- [x] Checked GitHub and all remote branches. Main at `1d18264` includes PRs 1–4. No open requests or unmerged remote branches at checkout. Build on those changes.
- [x] Cross-checked the supplied setwise-chatgpt-prompt.md. The nine B1 items and B2 audit match PR #4. The later mission and branch instructions take precedence.
- [x] Ran the demo on Chromium at 390 × 844 with a 1440 × 930 review check. Sign-in to sharing, denial checks and downloads completed. The sticky navigation overlapped the paper and route diagnostics reported delays.
- [x] Created this checklist in the first review branch.

## 1 · Reliability and safety

- [x] B1.1 Limit free replacements.
- [x] B1.2 Prevent publication after a refund.
- [x] B1.3 Reverse each debit at most once.
- [x] B1.4 Preserve concurrent edits.
- [x] B1.5 Attribute costs to the correct attempt.
- [x] B1.6 Prevent duplicate billing.
- [x] B1.7 Recover interrupted jobs or document costed options.
- [x] B1.8 Distinguish writer failures.
- [x] B1.9 Derive the subject on every delivery path.
- [x] B2 audit and no open critical or high findings in the reviewed code.
- [x] Duplicate, delayed and simultaneous credit, refund and subscription events.
- [x] Simulated Claude, Stripe, Resend and database failures preserve work and credit.
- [x] Security, tired teacher and department head review, phone and desktop, typecheck, lint, tests, production build.

[Stage 1 findings and evidence](reliability.md) · [#5](https://github.com/ojburnsey-tech/SetWise/pull/5) was incorporated by a separate contributor through [#11](https://github.com/ojburnsey-tech/SetWise/pull/11). Base `1d18264`. [Original B1 tests](../../tests/recovery.test.ts), [access](../../tests/access.test.ts), [privacy](../../tests/privacy.test.ts) and [resilience](../../tests/resilience.test.ts). The 28 resilience cases passed on PGlite and local PostgreSQL. The [Chromium journey](../../scripts/demo-journey.mjs) covered 390 × 844 and 1440 × 930. Typecheck, lint, tests, production build, evaluation and migration drift are checked on the review commit. A release still requires the external checks in the report.

## 2 · Paper quality

- [x] Plan, write, validate, repair and check the assembled paper before publication.
- [x] Recompute every supported calculation in code and reject unverifiable calculations.
- [x] Detect wrong totals, levels, missing evidence, repeats and off-topic questions. Report the results for at least 30 faulty papers.
- [x] One-command old and new prompt comparison.
- [x] Time limits tested and cost estimates by paper type.
- [x] Three reviews, phone and desktop, typecheck, lint, tests, production build.

[Merged #8](https://github.com/ojburnsey-tech/SetWise/pull/8) · Base `1d18264`, checked `81b67dc`. [Research](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-2-paper-quality/docs/assessment-evidence.md), [prompts](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-2-paper-quality/docs/prompt-preview.md), [pipeline and three reviews](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-2-paper-quality/docs/launch/paper-quality.md), [faults, timings and estimates](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-2-paper-quality/docs/launch/quality-checks.md) and [teacher scoring](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-2-paper-quality/docs/evaluation.md). Typecheck, lint, 166 tests, production build, offline comparison and migration drift passed. All 45 seeded faults caught with zero findings on the control. Verified answers stayed out of printed pupil copies and completed Chromium at 390 × 844 and 1440 × 930. Deadline handling used stubs. Live latency and teacher quality remain unmeasured.

## 3 · Five subjects · assigned elsewhere

Excluded by the founder after the initial checklist. These are reference checks for the separate subject work only. The catalogue and writer integrations have been merged by other contributors. A working demo does not count as approval by a teacher.

- [ ] Register subject names and rules in profiles. Gate new subjects at every entry point and show Coming soon until approved.
- [ ] Record opened sources, units, topics, timings, question types, bands and uncertainties. Keep converted paper material out of Git.
- [ ] A level Business profile, curriculum, evaluation and demo.
- [ ] A level Economics profile, curriculum, evaluation and demo.
- [ ] A level Geography profile, curriculum, evaluation and demo.
- [ ] A level Sociology profile, curriculum, evaluation and demo.
- [ ] GCSE Business Studies profile, curriculum, evaluation and demo.
- [ ] Data tables, charts, original source extracts and diagrams on screen, PDF and Word.
- [ ] Three reviews, phone and desktop, typecheck, lint, tests, production build.

## 4 · Teacher tools

Verify each feature in order with automated tests, keyboard and phone checks, and Word and PDF where relevant.

- [x] Save, tag, search, reuse and assemble questions. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Adjust difficulty, topic or marks and keep totals consistent. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Large print, simpler language at the same standard and scaffolding. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Class coverage and next topics based on paper history. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Shared folders, comments, review before use and team usage. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Printable marking and feedback sheets without storing pupil records. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Ten-minute retrieval quiz in under one minute with a board answer slide. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Propose a plan for each feature. No plan or price changes. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)
- [x] Three reviews, phone and desktop, typecheck, lint, tests, production build. [Evidence](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md)

[Draft #15](https://github.com/ojburnsey-tech/SetWise/pull/15) · Base `b1e354e` including #12–14. [Teacher instructions, seven plan proposals, tests and three reviews](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/teacher-tools.md) · [source notes](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/docs/launch/starter-references.md) · [keyboard checks](https://github.com/ojburnsey-tech/SetWise/blob/codex/launch-4-teacher-tools/scripts/teacher-tools.mjs). Code `4116dd1` passed typecheck, lint, 768 tests, production build, offline evaluation and Drizzle drift. An additional local PostgreSQL run passed 89 cases. Two demo teachers, 32 axe scans, protected PDF and Word downloads, all 96 quiz sets at phone and projector sizes. The last scripted dashboard-to-board step took 2.17 seconds. Word print checks used LibreOffice. Real classroom use and a live writer pilot remain untested.

## 5 · Design, speed and growth

- [x] Address observed delays and confusing steps while keeping SetAndMark recognisable.
- [x] Measure sign-in to finished first paper in under three minutes excluding writing time.
- [x] Measure mobile Lighthouse performance ≥90, accessibility ≥95 and SEO ≥95 on main public pages.
- [x] Useful public guide and free original sample per subject.
- [x] Measure sign-up, first paper, download, return and upgrade privately.
- [x] Three reviews, phone and desktop, typecheck, lint, tests, production build.

[Stage 5 measurements and review](design-speed.md) · Started after #17 and #18 and brought in main through #22. The sign-in page, first-time guide and redesigned screens match main. The worked example lives on How it works. The [first-paper check](../../scripts/first-paper.mjs) took 8.99 seconds on a phone and 7.30 seconds on desktop, including simulated writing. All 45 Lighthouse runs on 15 public pages met the targets. Median performance was 99–100 with 100 for accessibility and SEO. The [public check](../../scripts/check-public.mjs) covered 68 guides, 96 exercises and 192 A4 downloads. [Admin metrics](../../tests/teacher-activity.test.ts) used synthetic accounts on PGlite and PostgreSQL. Download counting is off by default.

## 6 · Launch readiness

- [x] Alerts, daily AI limit and emergency off switch. [Tests](../../tests/operations.test.ts)
- [x] Backups and verified restore on local PostgreSQL. [Procedure and evidence](../recovery.md#backup-drill). A drill on the live host is still to do.
- [x] [Click-by-click go-live guide](go-live.md) covering database, host, keys, email, Stripe, Google sign-in, Classroom, cron, smoke checks and rollback.
- [x] [Support guide](support.md) for twenty common teacher problems.
- [x] Follow the documents alone to run a fresh demo checkout.
- [x] Three reviews, phone and desktop, typecheck, lint, tests, production build.

Stage 6 was done by Claude, not in the chat that did Stages 1 to 5. On 26 December 2026 a fresh clone was set up with only the three README commands. It reached a finished demo paper in Chromium, with no settings changed. A production build on PostgreSQL 16 was used as an admin on a phone and as a second teacher. Checked there: the status page at 390 and 1440 pixels, a test alert, pausing and restarting paper writing, both scheduled jobs, and the health check with a missing migration and with no database. Resend was a local stand-in and papers were demo papers.

| Reviewer | What they would complain about | Change |
| --- | --- | --- |
| Hostile tester | The example sign-in secret is long enough to pass a length check, so a site left with it could have sessions forged. | The status page flags it. |
| Hostile tester | Anyone could overspend overnight without the owner knowing. | Alerts at 80% and 100% of the daily limit, and a pause button that works at once. |
| Tired teacher | Filling in the form only to learn that writing is paused. | A notice above the form, and no credit is taken. |
| Tired teacher | The Plans page talked about Stripe keys. | It now says paid plans aren't open yet. |
| Head of department | Paying, then staying on Free because Stripe can't reach SetAndMark. | Nobody can buy until the webhook secret is set, and failed Stripe updates alert the owner. |

**Not tested:** any live account. That includes Neon, Vercel, Resend, Claude, Stripe, Google and Microsoft. Follow the [go-live guide](go-live.md) and correct it as you go.

## Needs Olly

1. Coordinate the separately owned subject rollout and approvals.
2. Decide separately on a paid writer pilot, live integrations, production releases and any commercial changes. Local tests use synthetic data and simulated services.
3. Before enabling billing, rehearse checkout and reconciliation in test mode. Use a separate staging team to check email, Google, a sole head’s closure and backup retention.
4. Check the rollout of the model in #6 and subject work in #7, #9 and #10. Confirm the chosen model, rate card and access before approving the pilot. Ask a local teacher to verify examiner guidance against an authorised report.
5. Try the seven teacher tools with a head and a second teacher. Confirm the proposed plan split only after feedback. Check the agreements and two additive migrations on a staging copy.
6. Ask subject teachers to check the new samples for difficulty and accuracy before classroom use. Keep the daily download counter off unless those totals are useful. Confirm with the legal-page owner whether the two public school documents should appear in search results.
