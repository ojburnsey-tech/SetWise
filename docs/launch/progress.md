# Setwise launch checks

Read this first on resuming. Each stage has its own draft pull request, based on the preceding branch. A tick means there is evidence here or in the linked record. Live services, classroom quality and teacher approval need their own evidence. No merge or deployment is part of this work.

## Starting point

- [x] Read the six-stage mission, AGENTS.md, README, app, migrations, [previous review](../hardening.md), [writer comparison](../evaluation.md) and [recovery procedure](../recovery.md).
- [x] Checked GitHub and all remote branches. Main at `1d18264` includes PRs 1–4. No open requests or unmerged remote branches at checkout. Build on those changes.
- [ ] Check the separate brief against this list. See Needs Olly.
- [ ] Run the existing demo as a teacher on desktop and phone.
- [x] Created this checklist in the first review branch.

## 1 · Reliability and safety

- [ ] B1.1 Limit free replacements.
- [ ] B1.2 Prevent publication after a refund.
- [ ] B1.3 Reverse each debit at most once.
- [ ] B1.4 Preserve concurrent edits.
- [ ] B1.5 Attribute costs to the correct attempt.
- [ ] B1.6 Prevent duplicate billing.
- [ ] B1.7 Recover interrupted jobs or document costed options.
- [ ] B1.8 Distinguish writer failures.
- [ ] B1.9 Derive the subject on every delivery path.
- [ ] B2 audit and no open critical or high findings in the reviewed code.
- [ ] Duplicate, delayed and simultaneous credit, refund and subscription events.
- [ ] Simulated Claude, Stripe, Resend and database failures preserve work and credit.
- [ ] Security, tired teacher and department head review, phone and desktop, typecheck, lint, tests, production build.

## 2 · Paper quality

- [ ] Plan, write, validate, repair and check the assembled paper before publication.
- [ ] Recompute every supported calculation in code and reject unverifiable calculations.
- [ ] Detect wrong totals, levels, missing evidence, repeats and off-topic questions. Report the results for at least 30 faulty papers.
- [ ] One-command old and new prompt comparison.
- [ ] Time limits tested and cost estimates by paper type.
- [ ] Three reviews, phone and desktop, typecheck, lint, tests, production build.

## 3 · Five subjects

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

- [ ] Save, tag, search, reuse and assemble questions.
- [ ] Adjust difficulty, topic or marks and keep totals consistent.
- [ ] Large print, simpler language at the same standard and scaffolding.
- [ ] Class coverage and next topics based on paper history.
- [ ] Shared folders, comments, review before use and team usage.
- [ ] Printable marking and feedback sheets without storing pupil records.
- [ ] Ten-minute retrieval quiz in under one minute with a board answer slide.
- [ ] Propose a plan for each feature. No plan or price changes.
- [ ] Three reviews, phone and desktop, typecheck, lint, tests, production build.

## 5 · Design, speed and growth

- [ ] Address observed delays and confusing steps while keeping Setwise recognisable.
- [ ] Measure sign-in to finished first paper in under three minutes excluding writing time.
- [ ] Measure mobile Lighthouse performance ≥90, accessibility ≥95 and SEO ≥95 on main public pages.
- [ ] Useful public guide and free original sample per subject.
- [ ] Measure sign-up, first paper, download, return and upgrade privately.
- [ ] Three reviews, phone and desktop, typecheck, lint, tests, production build.

## 6 · Launch readiness

- [ ] Alerts, daily AI limit and emergency off switch.
- [ ] Backups and verified restore.
- [ ] Click-by-click go-live guide covering database, host, keys, email, Stripe, Google sign-in, Classroom, cron, smoke checks and rollback.
- [ ] Support guide for twenty common teacher problems.
- [ ] Follow the documents alone to run a fresh demo checkout.
- [ ] Three reviews, phone and desktop, typecheck, lint, tests, production build.

## Needs Olly

1. Supply `setwise-chatgpt-prompt.md` for a final cross-check. The supplied mission is the controlling document. Until that file is available, the B1 numbering and B2 scope come from PR #4, its tests and release review.
2. Arrange subject teacher review before switching on any new subject. Keep all four disabled until approved.
3. Decide separately on a paid writer pilot, live integrations, production releases and any commercial changes. Local tests use synthetic data and simulated services.
