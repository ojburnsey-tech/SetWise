# Release review • 22 December 2026

**Keep the change in draft.** The automated checks exercise the software with synthetic data. No one has yet judged a paper from the new writer. Do the [blind comparison](evaluation.md) before claiming anything about teaching quality. Use the [operating guide](recovery.md) for the migration, limits, restart windows and restore procedure.

## Nine reported failures

[The initial run](https://github.com/ojburnsey-tech/SetWise/actions/runs/51024231702) had 13 failing checks across all nine reports. The tests were added before the fixes. [Recovery tests](../tests/recovery.test.ts) use a migrated PGlite database, controlled delays and substitutes for the external services. The header regression also checks the delivery code directly.

| Risk at discovery | Change | What the test checks |
| --- | --- | --- |
| High · 1. Unlimited free rewrites | One free attempt per paper and question number, even if it fails. Three free attempts and ten reports per teacher per rolling hour. Extra reports can still be saved within the reporting limit. | Three simultaneous reports produce one replacement version. |
| Critical · 2. Publication after a refund | Only the current worker can publish. Marking a job failed and returning its credit happen together. | A late worker cannot revive a stalled, refunded paper. |
| Critical · 3. More than one refund | Each refund has a unique primary key derived from the debit. It uses the debit's time and department so it cannot inflate a new allowance. | Concurrent failure and recovery paths leave one debit and one reversal. |
| High · 4. Lost edits | Lock the latest paper, compare the original target and source, then replace that question alone. Conflicting edits keep their wording and a failed paid attempt is refunded. | A delayed remake preserves a concurrent edit to another question. |
| High · 5. Wrong costs | Record usage against the actual attempt as soon as a response arrives. Include cache usage, failed calls with known usage and free replacements. | Only the replacement gets its cost. A refusal still has a cost after returning credits. |
| Critical · 6. Double billing | Serialise checkouts per payer, reuse an open session, use a Stripe idempotency key and re-read the current subscription under the same lock. | Active checkout is refused, two submissions create one session, old cancellations are ignored and payment status reconciles. |
| High · 7. Interrupted jobs | Claim a saved queue entry on start. Recover abandoned jobs through polling or authenticated cron. A claimed job gets one restart. | An abandoned queued paper is picked up from the database. |
| High · 8. Unclear writer failures | Separate refusal, truncation, bad output, throttling, timeout and service errors. Permit one brief retry across the paper for rate limiting or overload, within the deadline. | Stubbed stop reasons, invalid JSON, timeouts and rate limits produce distinct outcomes. A malformed part is repaired once. |
| Medium · 9. Fixed subject label | Resolve the subject for review, single and bulk downloads and Classroom. | A source check covers the routes. Render and browser tests exercise Business, the only live subject. |

## Wider findings

| Severity | Finding and response |
| --- | --- |
| Critical | Hiding answers in the interface could still deliver them to the browser. The shared query removes mark schemes and model answers before serialisation. Shared library entries omit the content. A held download forces the pupil version. History, status, edits, reporting, creation of variants, Classroom posting and full exports remain owner-only. |
| High | Direct requests could bypass department rules. Block the public organisation API, scope admin changes to current members and invitations, match the invitation address and expiry, and serialise seat allocation. A reduction below membership blocks new use of the shared pool until corrected. No colleague or paper is removed. |
| High | The writer could incur uncontrolled costs. Allow two queued or writing papers per teacher. Reserve each provider call against a UK-day budget. Default to £10, log a warning at 80% and support an off switch. Keep the existing plan limits and payment grace for `past_due`. Check weekly and term resets in London time, including clock changes. |
| High | Check record keys, field types and sizes, topics, matching class, template ownership, numeric ranges and upload signatures on the server. Protect CSV fields against spreadsheet formulas. Bad requests cannot select another teacher's paper through a form ID. |
| High | Raw notes and edited question text could carry personal information. Pass only recognised preferences to the writer. Use the original wording for replacements and Version B, recovering it from generated history on older papers. Never include class lists, account details, report notes or class names in writer instructions. Avoid identifying pupil details in any free text. Existing generated sources can still contain information supplied before these controls. |
| High | Delivery errors could duplicate a Classroom post or leave a mark scheme unscheduled. Check scopes and due dates, reserve the submission and remember completion. Distinguish a published paper from a failed follow-up. An uncertain result requires a check in Drive and Classroom before any manual retry. |
| High | Database or provider failure could lose work or mislead teachers. Separate the paper transaction from its notification, give sign-in and checkout failure feedback, preserve saved jobs on connection loss and test a [restore into a separate PGlite instance](../tests/restore.test.ts). The restore drill checks user, paper, history and charge. |
| High | The export missed history and activity. Include owned data, billing status, connected provider metadata, reports, versions and usage alongside the downloads. Exclude credentials. Guard deletion until personal billing ends and ownership is handed over. Local cascades and cleanup cover app records. No real account was deleted. |
| Medium | Split wide tables into readable groups. Render multiple tables in the review and both downloads. [Print tests](../tests/print.test.ts) check long wording, sterling, accents, large print, scheme inclusion and a multipage PDF. [Browser checks](../scripts/demo-journey.mjs) exercise a 390px viewport. Keyboard and focus changes need a physical keyboard and screen reader pass. |

## Where access was checked

Reviewed page handlers, layouts, eight server action modules and seven API handlers. This combines code review with selected boundary tests. It is not an exhaustive role-by-role browser test.

| Visitor | Boundary |
| --- | --- |
| Signed out | Public marketing, sign-in and invitation entry points only. Private APIs require a session. Cron requires a bearer secret and Stripe verifies signatures. |
| Teacher | Own papers, classes, templates, search, activity and export. Unrelated papers stay hidden. |
| Department member | Shared papers for the current department only. The hold lasts 14 days and covers model answers too. A former member loses this route. |
| Department admin or head | Team administration within the current department. No override of another teacher's hold. Only the owner can confirm a handover to another admin. |
| Site admin | Server-side email allowlist. Keep operational reporting separate from paper delivery. |

## Remaining release checks

- **High, requires permission or external infrastructure.** Run the paid pilot and teacher review. Test billing, delivery, revoked Google permissions, monitoring, migration and snapshot recovery in an authorised staging environment. Reconcile a controlled invoice against recorded usage. Provider calls with a lost response cannot be priced exactly and old overcounts cannot be reconstructed without records. Connect the budget warning to an operator. No live service was exercised.
- **High, requires an account and retention policy.** Rehearse full closure on an isolated test account, including a head without a successor. Such a head currently needs assisted closure. Provider records, downloaded copies, backups and Google posts have separate lifecycles. Review historical data before allowing it to be sent to the writer. Scrubbed app telemetry does not control third-party infrastructure logs.
- **Medium.** Visually inspect real printouts and Word pagination. Test assistive technology, real phones and large account exports. The account archive is assembled in memory. A large library may need a separate export process.
- **Medium.** The writer uses a pool of coined titles, phrase checks, nine calculation formulas and normalised text matching. It cannot guarantee a unique trading name, the right formula for the business decision, genuine balance, difficulty, timing or originality. Check these in the [teacher rubric](evaluation.md). See the [evidence and its limits](assessment-evidence.md).
