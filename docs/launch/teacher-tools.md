# Stage 4 · Teacher tools

Independent from the other drafts. No change to prices, allowances, credit rules or plan access. The plan names below are suggestions for the founder. All checks use synthetic accounts and original practice material in a local demo.

## 1 · Question bank

From a ready paper choose **Paper tools**, tick your questions and add tags. Use **Library → Question bank** to find saved wording or tags, select questions, reorder, name the new paper, set minutes and optionally link a matching class. Each saved question includes its source, tables and marking guidance, independent of later edits. Check the original marking before reusing a question. The bank preserves the teacher’s saved material, including any errors in older samples.

- [Bank tests](../../tests/studio-bank.test.ts) passed on PGlite and PostgreSQL 17.12. They cover ownership, tags, missing keys, isolation, repeated submissions, class matching, mixed units, ordering, totals and Word and PDF output. One paper and one history entry even on a simultaneous retry.
- [Chromium](../../scripts/teacher-tools.mjs) used Tab, Space and Enter to save two questions, clear an empty search, search an uppercase tag, reorder, assemble a ten-mark test and download PDF and DOCX. Measured zero horizontal overflow at 390 × 844 and 1440 × 930. The mobile navigation fix from the reliability draft is included here for standalone testing.
- Each bank is private to its teacher. Selection is limited to one unit, 20 questions and 120 marks to keep the result printable. Conflicting sources and duplicated wording are rejected. The server reads the trusted snapshot and resolves the class again. Saving uses an additive table, with no change to existing papers.
- Recommend **Pro** for building custom papers from the bank, with the same access for School. Reusing existing content requires no writer call.

## 2 · Change one question

In **Paper tools → Change a question**, choose the question number. A swap reuses one of your saved questions. A topic or marks change replaces the entire selected question with one fresh task at an explanation or analysis tariff drawn from this unit. Easier and harder use the existing remake. The form shows the proposed total before submission. A change from six marks to nine increases the total by three. Other questions keep their marks.

- [Change tests](../../tests/studio-change.test.ts) cover simultaneous submissions, wrong owner, stale paper, restricted choices, new marking bands, saved questions, both difficulty directions, restoring totals, an edit during writing, failed repair and one reversal. The app checks the latest saved paper under a lock before replacing the question. Version history retains the previous wording and marks.
- The keyboard journey changed a six-mark part on the starter to a nine-mark analysis. The ten-mark paper became thirteen marks in the browser and PDF. DOCX downloaded too. Swapping back restored ten marks. Both screen widths fit without horizontal scrolling. The earlier demo example used a weak generic explanation. A regression now requires the staff and owner to have distinct interests when consultation matters.
- Recommend the existing **Free** remake option for difficulty, with targeted changes and bank swaps in **Pro** and School. The existing one-credit remake applies to newly written replacements. No credit is used by a local swap. No live replacement was requested.

## 3 · Pupil copies

Choose **Pupil copies** in Paper tools or **Adapt a pupil copy** in Download. Combine larger print, shorter wording and planning prompts. Preview the changes before printing. The copy is made on demand. The paper, original evidence, subject terms, mark scheme, commands, quantities and marks stay in place. No pupil identity, work or result is needed.

- [Six copy tests](../../tests/studio-copies.test.ts) exercise the eight option combinations, protected vocabulary, conditions and amounts, redaction and individual PDF and Word exports. The wording tool substitutes a small set of phrases. It leaves direct wording alone and reports the number of changes. A teacher should judge whether the change suits the class.
- Chromium keyboard checks at both widths selected all three controls and downloaded enlarged Word and PDF files. Both showed the planning prompts. Answers stayed out even with a request for both documents. A stale preview returned 409. Extracted text and Word XML confirmed the ten marks and two prompts. Word body text was 16 pt. The page preview shortens the answer space on screen.
- Recommend all three adaptations on **Free**, also available in Pro and School. They use no writer credits. Physical print, pupils’ reading needs and individual access arrangements still need teacher review.

## 4 · Class coverage

Open **Classes → a class → Topic coverage**. See each unit’s topics, how many papers included them, how many marks were set and a link to the most recent paper by creation date. Start a new paper with a suggested topic and class already selected. Check the class has covered that topic first.

- [Coverage tests](../../tests/studio-coverage.test.ts) count each ready paper once per topic, using the class owner’s papers and the marks on the saved question parts. Older questions can use the whole question’s topic. Parts without a matching topic or valid mark value are counted separately. Drafts, failures, other classes and ticks in the teaching list do not change coverage.
- Suggestions put missing topics first, then the least recently set. A generated paper cannot show whether pupils sat it or what they learnt. No pupil results are collected.
- Chromium at both widths showed one topic on a ten-mark paper. A keyboard user followed the date to the original and opened the next suggested topic. This view is for planning on screen. The linked paper has the usual downloads.
- Recommend **Pro** and School. No new data store or writer call is needed.

### Integration with the new subject list

After the first four tools passed, #8 and #7 landed on main. At `3a06116` a clean install failed type checking at `generate.ts:333`. The merged writer contained two versions of the same code. The [writer checks](../../tests/writer-integration.test.ts) also reproduced the rejection of papers with no shared sources. The subject contributor’s repair landed in #9 and the branch was rebased onto it and #10. The final branch keeps main’s assembly, profiles and offline prompt comparison. It extends demo versions to preserve the structure of a paper built from saved questions. No curriculum, subject profiles or historical prompts changed here.

[Catalogue checks](../../tests/studio-catalogue.test.ts) exercise every unit’s available commands and saved questions. The tools keep question tables, code and any earlier source needed for later questions. Worked solutions stay out of adapted copies. The new subjects’ demo wording is illustrative only. These tests check structure and access, not subject quality or readiness for classroom use. Approval remains a separate decision for each subject.

The updated Business starter has four marks in the first question and six in the second. The keyboard journey reads the selected marks from the question and checks the new total and the swap back to ten. The example under section 2 describes the earlier run.

## 5 · Department review

A head or admin creates a folder under **Department → Department folders**. Verified invitees can find pending invitations on the Department page. In **Paper tools → Department review** the author chooses a folder. Submitting removes any direct department share. Only the author and reviewers see the submission. The author can withdraw it. Direct library sharing is still available for papers outside this review process.

- A different head or admin can comment on the whole paper or a question, request changes with a reason, or approve that version. Only an approved version can be downloaded from the folder. Editing the paper hides the changed version from colleagues until a fresh review. Review comments stay with the author and reviewers. New team comments appear only after approval. An answer hold blocks the key, comments and approval for colleagues. The preview cannot stop someone photographing a screen or keeping an earlier download.
- [Thirteen tests](../../tests/studio-review.test.ts) cover membership, roles, private and released content, held answers, old links, archives, simultaneous decisions, retries, notes written during approval, stale forms, withdrawal and net school spend. One test caught a private note that could have become public to colleagues during approval. The server now checks the intended audience and rejects the stale post. Review notes are for the paper only. The warning and input checks cannot identify every possible personal detail in free text.
- Two demo teachers used the keyboard to create and join a team with simulated mail, create a folder, submit, comment on a question, approve, download and withdraw. Until approval both the direct and review downloads returned 404 for the reviewer. After withdrawal the last answers link returned 404. Phone and desktop fitted. The ten-mark PDF and Word pupil files lacked the scheme and sample solution. The separate answer files included them. The first long browser check timed out after a comment while development files were being updated. The isolated sequence and the complete rerun passed. After #11 landed, the two-teacher workflow passed again. All 41 teacher tool tests up to this point passed against a fresh local PostgreSQL 17 database.
- The head sees current counts for the review queue, changes requested and approved papers, with net credits for this term. The credit total uses the ledger calculation, including anonymous receipts for departed members. Individual usage is visible only to the teacher and managers. Personal downloads include the teacher’s bank, their own comments and their review records.
- Recommend **School**. Nothing is newly paywalled. The three additional review tables hold folder names, decisions, comments and references to papers. The bank and review migrations add tables and indexes only. Roll back by reverting the application version and leaving the additions in place. Preserve any new records before a later schema clean-up.

## 6 · Marking pack

Use **Paper tools → Marking pack** or **Download → Marking pack**. Print a blank grid for 30 register numbers and a feedback sheet to copy for each pupil. Choose PDF, Word or browser print. A second version carries its letter even if its title and total match the first. On long papers each grid has up to six parts. One total at the end covers the whole paper. The number beside each part is the maximum available.

- [Pack tests](../../tests/studio-marking.test.ts) check projection, totals, part labels, a 26-part split, version letters and both formats. Every unit in the [catalogue exercise](../../tests/studio-catalogue.test.ts) produced a 24-mark grid. [File checks](../../tests/studio-review.test.ts) reject signed-out, stale, withdrawn, private and unfinished downloads. Approved colleagues can print blank sheets during an answer hold. No marking fields, pupil records, extra database tables or writer calls are involved.
- Chromium navigated by keyboard at 390 × 844 and 1440 × 930 and downloaded all six combinations. The first check found seven hidden controls from the previous page. The test now checks the pack for all inputs, the whole screen for visible inputs and a fresh page load for any inputs. Browser printing initially added a blank page and a preview message. Both were fixed. Print now shows all 30 rows, five parts, the ten-mark total and retry space on two A4 pages.
- Direct PDFs and Word files printed by LibreOffice had the same page counts. The starter, a four-part paper, a 24-part paper and a 26-part paper used two, two, five and seven pages respectively. No physical printer or Microsoft Word installation was used.
- Recommend **Free**, Pro and School. Complete the sheets on paper or in school-approved storage. Setwise cannot recover a completed copy.
- A 120-character title without spaces extended outside the PDF. A long word can now wrap on the print copy. I checked the word positions in six, eighteen and twenty-four-part PDF and Word examples with that title. All text was inside the margins and the original title stayed intact.

### Coordinating the database changes

The starting point is `30466c5`. The draft launch legal changes in [#12](https://github.com/ojburnsey-tech/SetWise/pull/12) at `273889f` independently use Drizzle position 0003. **Do not apply two different histories or overwrite a journal.** Integrate one change first, bring its full migration history into the second branch and regenerate only the second, unpublished additions from the combined schema. Keep all previously applied timestamps and SQL unchanged. The next timestamp must be later than the last applied one. Review the SQL for additions only, check a fresh database, an upgrade from the first history and a second no-op run. Re-run the application and export checks, including the agreement and teacher archive files.

I rehearsed the two orders on separate, new local PostgreSQL 17 databases with the draft SQL and sequential journals in scratch space. All seven new tables were present in each order. A synthetic teacher inserted between steps survived and repeating the migration added no entries. This checks the SQL and sequence. No branches were merged and no live changes were made. The final combined schema and app still need a check after integration.
