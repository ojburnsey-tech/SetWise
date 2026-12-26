# Stage 4 · Teacher tools

Built on main at `b1e354e`, including the agreement flow and the latest template changes. No change to prices, allowances, credit rules or plan access. The plan names below are suggestions for the founder. All checks use synthetic accounts and original practice material in a local demo.

## 1 · Question bank

On a ready paper choose a question, then **Save to question bank**. To save several at once with tags, use **More → Save several questions**. Use **Library → Question bank** to find saved wording or tags, select questions, reorder, name the new paper, set minutes and optionally link a matching class. Each saved question includes its source, tables and marking guidance, independent of later edits. Check the original marking before reusing a question. The bank preserves the teacher’s saved material, including any errors in older samples.

- [Bank tests](../../tests/studio-bank.test.ts) passed on PGlite and PostgreSQL 17.12. They cover ownership, tags, missing keys, isolation, repeated submissions, class matching, mixed units, ordering, totals and Word and PDF output. One paper and one history entry even on a simultaneous retry.
- [Chromium](../../scripts/teacher-tools.mjs) used Tab, Space and Enter to save two questions, clear an empty search, search an uppercase tag, reorder, assemble a ten-mark test and download PDF and DOCX. Measured zero horizontal overflow at 390 × 844 and 1440 × 930. The mobile navigation fix is now in the base branch.
- Each bank is private to its teacher. Selection is limited to one unit, 20 questions and 120 marks to keep the result printable. A teacher can delete a saved question. Papers already built from it keep their copy. Conflicting sources and duplicated wording are rejected. The server reads the trusted snapshot and resolves the class again. Saving uses an additive table, with no change to existing papers.
- Recommend **Pro** for building custom papers from the bank, with the same access for School. Reusing existing content requires no writer call.

## 2 · Change one question

On a ready paper choose a question, then **Swap for another question**. A swap reuses one of your saved questions. A topic or marks change replaces the entire selected question with one fresh task at a mark value drawn from this unit. For a custom design, the writer also gets the same layout notes as the rest of the paper. A mocked request caught the missing notes on a retry. Easier and harder use the existing remake. The form shows the proposed total before submission. A change from six marks to nine increases the total by three. Other questions keep their marks.

- [Change tests](../../tests/studio-change.test.ts) cover simultaneous submissions, wrong owner, stale paper, restricted choices, new marking bands, saved questions, both difficulty directions, restoring totals, an edit during writing, failed repair and one reversal. The app checks the latest saved paper under a lock before replacing the question. Version history retains the previous wording and marks.
- The keyboard journey changed a six-mark part on the starter to a nine-mark analysis. The ten-mark paper became thirteen marks in the browser and PDF. DOCX downloaded too. Swapping back restored ten marks. Both screen widths fit without horizontal scrolling. The earlier demo example used a weak generic explanation. A regression now requires the staff and owner to have distinct interests when consultation matters.
- Recommend the existing **Free** remake option for difficulty, with targeted changes and bank swaps in **Pro** and School. The existing one-credit remake applies to newly written replacements. No credit is used by a local swap. No live replacement was requested.

## 3 · Pupil copies

Choose **Download → Pupil copies**. Combine larger print, shorter wording and planning prompts. Preview the changes before printing. The copy is made on demand. The paper, original evidence, subject terms, mark scheme, commands, quantities and marks stay in place. No pupil identity, work or result is needed.

- [Six copy tests](../../tests/studio-copies.test.ts) exercise the eight option combinations, protected vocabulary, conditions and amounts, redaction and individual PDF and Word exports. The wording tool substitutes a small set of phrases. It leaves direct wording alone and reports the number of changes. A teacher should judge whether the change suits the class.
- Chromium keyboard checks at both widths selected all three controls and downloaded enlarged Word and PDF files. Both showed the planning prompts. Answers stayed out even with a request for both documents. A stale preview returned 409. Extracted text and Word XML confirmed the ten marks and two prompts. Word body text was 16 pt. The page preview shortens the answer space on screen.
- After the templates on main changed, I used each of the 20 design samples to make a large print copy with simpler wording and planning prompts. One multiple-choice prompt was attached to the final answer option. The correction keeps options unchanged and attaches the prompt to the question. A test reproduces this. I compared text sizes with ordinary copies in both formats. The median size of the sampled prompt text increased in all 40 comparisons. All 178 prompts were present in each format in print order. The 147 PDF pages and 140 pages converted from Word carried no test answer marker. The margin labels on some designs interrupted a layout-based text search, so I also checked reading order and the Word document text. The twelve designs added in #16 were then checked the same way. All 94 prompts appeared in their PDF and Word copies with no answer text, and their marking packs carried the right totals. A prompt after a question set over several lines, such as simultaneous equations, now starts on its own line. This does not check every line visually or guarantee a particular pupil can use the copy.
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

A head or admin creates a folder under **Department → Department folders**. Verified invitees can find pending invitations on the Department page. In **Share → Department → Ask for review first** the author chooses a folder. Submitting removes any direct department share. Only the author and reviewers see the submission. The author can withdraw it. Direct library sharing is still available for papers outside this review process.

- A different head or admin can comment on the whole paper or a question, request changes with a reason, or approve that version. Only an approved version can be downloaded from the folder. The download keeps the paper’s design and the department crest. Editing the paper hides the changed version from colleagues until a fresh review. Review comments stay with the author and reviewers. New team comments appear only after approval. An answer hold blocks the key, comments and approval for colleagues. The preview cannot stop someone photographing a screen or keeping an earlier download.
- [Review tests](../../tests/studio-review.test.ts) cover membership, roles, private and released content, held answers, old links, archives, simultaneous decisions, retries, notes written during approval, stale forms, withdrawal and net school spend. One test caught a private note that could have become public to colleagues during approval. The server now checks the intended audience and rejects the stale post. Review notes are for the paper only. The warning and input checks cannot identify every possible personal detail in free text.
- Two demo teachers used the keyboard to create and join a team with simulated mail, create a folder, submit, comment on a question, approve, download and withdraw. Until approval both the direct and review downloads returned 404 for the reviewer. After withdrawal the last answers link returned 404. Phone and desktop fitted. The ten-mark PDF and Word pupil files lacked the scheme and sample solution. The separate answer files included them. The first long browser check timed out after a comment while development files were being updated. The isolated sequence and the complete rerun passed. After #11 landed, the two-teacher workflow passed again. All 41 teacher tool tests up to this point passed against a fresh local PostgreSQL 17 database.
- The head sees current counts for the review queue, changes requested and approved papers, with net credits for this term. The credit total uses the ledger calculation, including anonymous receipts for departed members. Individual usage is visible only to the teacher and managers. Personal downloads include the teacher’s bank, their own comments and their review records.
- Recommend **School**. Nothing is newly paywalled. The three additional review tables hold folder names, decisions, comments and references to papers. The bank and review migrations add tables and indexes only. Roll back by reverting the application version and leaving the additions in place. Preserve any new records before a later schema clean-up.

## 6 · Marking pack

Use **Download → Marking pack**. Print a blank grid for 30 register numbers and a feedback sheet to copy for each pupil. Choose PDF, Word or browser print. A second version carries its letter even if its title and total match the first. On long papers each grid has up to six parts. One total at the end covers the whole paper. The number beside each part is the maximum available.

- [Pack tests](../../tests/studio-marking.test.ts) check projection, totals, part labels, a 26-part split, version letters and both formats. Every unit in the [catalogue exercise](../../tests/studio-catalogue.test.ts) produced a 24-mark grid. [File checks](../../tests/studio-review.test.ts) reject signed-out, stale, withdrawn, private and unfinished downloads. Approved colleagues can print blank sheets during an answer hold. No marking fields, pupil records, extra database tables or writer calls are involved.
- Chromium navigated by keyboard at 390 × 844 and 1440 × 930 and downloaded all six combinations. The first check found seven hidden controls from the previous page. The test now checks the pack for all inputs, the whole screen for visible inputs and a fresh page load for any inputs. Browser printing initially added a blank page and a preview message. Both were fixed. Print now shows all 30 rows, five parts, the ten-mark total and retry space on two A4 pages.
- Direct PDFs and Word files printed by LibreOffice had the same page counts. The starter, a four-part paper, a 24-part paper and a 26-part paper used two, two, five and seven pages respectively. No physical printer or Microsoft Word installation was used.
- Recommend **Free**, Pro and School. Complete the sheets on paper or in school-approved storage. Setwise cannot recover a completed copy.
- A 120-character title without spaces extended outside the PDF. A long word can now wrap on the print copy. I checked the word positions in six, eighteen and twenty-four-part PDF and Word examples with that title. All text was inside the margins and the original title stayed intact.

## 7 · Ten-minute quiz

Choose **Dashboard → 10-minute quiz → Show on board**. A teacher can read through the five questions first, swap a question for the spare or shuffle the order. Give the class six minutes to recall, two to explain and two to check. Start or pause the timer as needed. Only **Show answers** reveals the key. Escape closes the board. Reopening it resets the timer and hides the answers. Print matching copies using the five-digit set number.

- [The sets](../../src/lib/starters/sets.ts) cover 96 subject and level choices in the current catalogue. Each has a follow-up for the teacher. These are fixed, original activities. Shuffling changes order. It cannot make a fresh set of six. See the [source notes and limitations](starter-references.md). A teacher of the subject still needs to confirm suitability.
- [Content checks](../../tests/studio-starters.test.ts) and [quiz checks](../../tests/studio-quiz.test.ts) cover availability, handout privacy, order, the ten-minute clock, separate files, accents, expired links and access. Run `npx --no-install tsx scripts/check-starters.ts` offline. It checked 576 distinct prompts, all 69,120 possible five-question orders and 345,600 single swaps.
- A keyboard journey starting on the dashboard at 390 × 844 opened the board in 3.02 seconds on a local development server before the agreement changes and 1.56 seconds after them. This measures the app and scripted key presses, excluding reading and choosing a different subject. The timer follows elapsed time even after a delayed screen update. The answer slide never opens on a timer. I also opened the default five questions and the answers on every one of the 96 courses at 1366 × 768 and 390 × 844. All 384 board views fitted in Chromium with no need to scroll.
- Generated both sides in both file types for every course in the default order and a second order with the spare. All 384 direct PDFs and 384 Word documents converted locally in LibreOffice stayed on one A4 page. The question sheets were portrait and the answers landscape. I checked extracted text, the practice notice, page edges and long answer fragments. A separate test checked every answer in a sample Word file. No Microsoft Word installation, projector or physical printer was used.
- Recommend **Free**, Pro and School. There is no writer call, saved attempt, score or pupil login. The downloads have separate links for the pupil sheet and the teacher’s answer slide. Print only the former for the class.

## Coordinating the database changes

[The agreement change](https://github.com/ojburnsey-tech/SetWise/pull/12) landed on main before publication of this draft. Its migration 0003 remains intact. I regenerated the two unpublished additions in the next positions using Drizzle. The SQL for [0004](../../drizzle/0004_question_bank.sql) and [0005](../../drizzle/0005_department_reviews.sql) matched the draft additions byte for byte. No change to the legal tables, their snapshots or their timestamps.

On a new local PostgreSQL 17 database I applied the first four migrations from main at `b1e354e`, inserted a synthetic teacher, then applied the actual six-entry journal from this branch twice. All seven new tables were present. The teacher survived. The second pass added no entries. A fresh six-migration install also passed the teacher-tool tests. Before release, take a backup and repeat the upgrade on an isolated staging copy. Reverting the app leaves the additive tables available. No production change was made.

## Three final reviews

**Security tester.** The server checks ownership, role, membership and the version of the paper. I tried another teacher’s identifiers, changed link arguments, retried saves and asked for a held answer key. I also checked the accounts after withdrawal. Both ZIP files kept the agreement records. Only the author had the saved questions and only the reviewer had their own note. A simulated change between a credit reservation and starting a rewrite reproduced an overwrite. The selected question and its evidence are now checked both when opening and saving a rewrite. The [regression](../../tests/studio-change.test.ts) preserved the other edit and returned one credit.

**Teacher at 10 pm.** Start with the dashboard quiz, use All papers for reuse and the paper itself to adapt an existing paper. A total updates before a replacement is requested. Pupil copies use separate links from answers. Board controls stay put when the clock stops and the key needs a deliberate action. After the agreement and design changes I repeated the two-teacher keyboard journey. The 16 screens or states at 390 × 844 and 1440 × 930 had no horizontal overflow. Axe found no violations across 32 scans with its WCAG 2 A, AA, 2.1 AA and 2.2 AA tags. Automated checks cannot establish classroom usability or full accessibility.

**Head of department.** An independent colleague approves a specific version, edits remove that approval from view, comments have an audience and usage reflects refunds. One person cannot approve their own submission. The author needs another head or admin as reviewer. A separate direct share remains available outside the review workflow. Make that distinction clear to the department. Keep the recommendations in sections 1–7 as proposals until teacher interviews and the founder’s decision. The privacy notice and school data agreement dated 23 December 2026 cover saved questions, folders, review decisions and comments. A solicitor still needs to review them.

### Repeating the checks

Follow the demo instructions in the README in an isolated checkout with synthetic keys, no database URL, no delivery providers and a local Chromium installation. Use the same Playwright Core setup as the demo workflow. Set `CI=true`, `SETWISE_ALLOW_PGLITE=1` and, if needed, `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` to the Chromium binary. Keep port 3000 free. The script uses a new in-memory database and synthetic .invalid addresses.

```sh
npm test -- tests/studio-*.test.ts
npx --no-install tsx scripts/check-starters.ts
SETWISE_CHECK_ALL_BOARDS=true node scripts/teacher-tools.mjs
```

The optional `SETWISE_EVIDENCE_DIR` points at an existing private directory for example downloads and screenshots. Keep it outside Git. An independent accessibility run injected axe-core into this local journey at each screenshot. No automated run signs up a real teacher, calls a paid writer or checks the accuracy of every answer with a subject specialist.

For a PostgreSQL run follow the local socket instructions in [reliability](reliability.md#repeating-the-checks). The same `npx --no-install tsx scripts/postgres-check.ts` command now includes the studio tests. It ran 89 cases, including the 28 resilience cases, using a fresh local PostgreSQL 17.12 installation. Database-backed teacher-tool tests used that instance. Rendering and other pure tests run without database calls.


A full run caught a test import racing the in-memory database setting and finding tables from an older, unpublished demo. I moved the setup ahead of every Vitest file. A new test checks that an inherited database path and delivery keys cannot reach the suite. The 61 teacher cases passed with an unusable connection string and a sentinel disk path. That path was never created. Give a previous checkout with an unpublished migration history its own demo directory. Do not mix its journal with this one.

When a second simulated teacher signed up, a fast search once selected from the unfiltered course list. A partial search for “business a2” also matched Professional Business Services. The journey now waits for the specific Business Studies A2 search and checks the chosen chip. The full rerun completed both sign-ups, withdrawal and both archive checks. The dashboard to board step took 2.17 seconds on this run.
