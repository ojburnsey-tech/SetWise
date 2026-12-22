# Stage 4 · Teacher tools

Independent from the other drafts. No change to prices, allowances, credit rules or plan access. The plan names below are suggestions for the founder. All checks use synthetic accounts and original practice material in a local demo.

## 1 · Question bank

From a ready paper choose **Paper tools**, tick your questions and add tags. Use **Library → Question bank** to find saved wording or tags, select questions, reorder, name the new paper, set minutes and optionally link a matching class. Each saved question includes its source, tables and marking guidance, independent of later edits. Check the original marking before reusing a question. The bank preserves the teacher’s saved material, including any errors in older samples.

- [Bank tests](../../tests/studio-bank.test.ts) passed on PGlite and PostgreSQL 17.12. They cover ownership, tags, missing keys, isolation, repeated submissions, class matching, mixed units, ordering, totals and Word and PDF output. One paper and one history entry even on a simultaneous retry.
- [Chromium](../../scripts/teacher-tools.mjs) used Tab, Space and Enter to save two questions, clear an empty search, search an uppercase tag, reorder, assemble a ten-mark test and download PDF and DOCX. Measured zero horizontal overflow at 390 × 844 and 1440 × 930. The mobile navigation fix is in the reliability draft.
- Each bank is private to its teacher. Selection is limited to one unit, 20 questions and 120 marks to keep the result printable. Conflicting sources and duplicated wording are rejected. The server reads the trusted snapshot and resolves the class again. Saving uses an additive table, with no change to existing papers.
- Recommend **Pro** for building custom papers from the bank, with the same access for School. Reusing existing content requires no writer call.
