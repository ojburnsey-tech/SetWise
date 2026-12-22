# Stage 4 · Teacher tools

Independent from the other drafts. No change to prices, allowances, credit rules or plan access. The plan names below are suggestions for the founder. All checks use synthetic accounts and original practice material in a local demo.

## 1 · Question bank

From a ready paper choose **Paper tools**, tick your questions and add tags. Use **Library → Question bank** to find saved wording or tags, select questions, reorder, name the new paper, set minutes and optionally link a matching class. Each saved question includes its source, tables and marking guidance, independent of later edits. Check the original marking before reusing a question. The bank preserves the teacher’s saved material, including any errors in older samples.

- [Bank tests](../../tests/studio-bank.test.ts) passed on PGlite and PostgreSQL 17.12. They cover ownership, tags, missing keys, isolation, repeated submissions, class matching, mixed units, ordering, totals and Word and PDF output. One paper and one history entry even on a simultaneous retry.
- [Chromium](../../scripts/teacher-tools.mjs) used Tab, Space and Enter to save two questions, clear an empty search, search an uppercase tag, reorder, assemble a ten-mark test and download PDF and DOCX. Measured zero horizontal overflow at 390 × 844 and 1440 × 930. The mobile navigation fix is in the reliability draft.
- Each bank is private to its teacher. Selection is limited to one unit, 20 questions and 120 marks to keep the result printable. Conflicting sources and duplicated wording are rejected. The server reads the trusted snapshot and resolves the class again. Saving uses an additive table, with no change to existing papers.
- Recommend **Pro** for building custom papers from the bank, with the same access for School. Reusing existing content requires no writer call.

## 2 · Change one question

In **Paper tools → Change a question**, choose the question number. A swap reuses one of your saved questions. A topic or marks change replaces the entire selected question with one fresh task at an explanation or analysis tariff drawn from this unit. Easier and harder use the existing remake. The form shows the proposed total before submission. A change from six marks to nine increases the total by three. Other questions keep their marks.

- [Change tests](../../tests/studio-change.test.ts) cover simultaneous submissions, wrong owner, stale paper, restricted choices, new marking bands, saved questions, both difficulty directions, restoring totals, an edit during writing, failed repair and one reversal. The app checks the latest saved paper under a lock before replacing the question. Version history retains the previous wording and marks.
- The keyboard journey changed a six-mark part on the starter to a nine-mark analysis. The ten-mark paper became thirteen marks in the browser and PDF. DOCX downloaded too. Swapping back restored ten marks. Both screen widths fit without horizontal scrolling. The earlier demo example used a weak generic explanation. A regression now requires the staff and owner to have distinct interests when consultation matters.
- Recommend the existing **Free** remake option for difficulty, with targeted changes and bank swaps in **Pro** and School. The existing one-credit remake applies to newly written replacements. No credit is used by a local swap. No live replacement was requested.
