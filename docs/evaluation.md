# Compare paper writers

Run `npm run evaluate` without a key. It writes 13 matched prompt pairs, an overview and 45 individual fault results to the ignored `.evaluation` directory. Compare the JSON files side by side. The [summary](launch/quality-checks.md) and [prompt examples](prompt-preview.md) are reproducible copies of the generated Markdown. The baseline prompts, schemas and profile are frozen at `2324218`. The offline run adapts a common plan to the two schemas. No generated responses or teacher ratings are implied.

After explicit approval only, set ANTHROPIC_API_KEY privately and run `SETWISE_EVAL_APPROVED=yes npm run evaluate -- --live` in a POSIX shell. In PowerShell use `$env:SETWISE_EVAL_APPROVED="yes"; npm run evaluate -- --live`. Keep the model at claude-sonnet-5-6. Run in a clean worktree with no production settings. Local files are overwritten on each run. Archive privately before repeating.
## Optional paid comparison

**Untested on live output.** Only after separate approval, put the key in a private shell with no database URL or production settings and the default model `claude-sonnet-5-5`. Run `SETWISE_EVAL_APPROVED=yes npm run evaluate -- --live` in a POSIX shell. In PowerShell use `$env:SETWISE_EVAL_APPROVED="yes"; npm run evaluate -- --live`. Remove the approval flag and key afterwards. Keep the time-stamped folder under `.evaluation` private.

The 13 cases include four unit mocks, a retrieval quiz, a single-topic test, a 37-mark test, a calculation booklet, Version B and four replacements. Each arm gets the same inputs, model and 16,000 output limit per call. The candidate gets one quality repair per request. Each arm has 270 seconds. The comparison runs sequentially, so use it to compare writing quality and spend. The app runs up to three question calls together. Both writers face the same diagnostics. Old outputs lack structured calculations and evidence fields. Review these findings separately from actual errors.

The local split implies 84 calls before repairs at about £2.52 in the typical scenario. A higher scenario with up to 147 calls including 13 possible repairs costs about £20.90. See the [per-paper estimates](launch/quality-checks.md) for token assumptions, times and exchange rate. The runner refuses to reserve more than £25 using its local estimate and makes no automatic network retries. Actual provider charges can differ. Set an independent provider budget and confirm the current rates before approval.

## Independent review

Give two teachers just the `review` folder and this grid. The live runner randomly picks the first left writer and alternates thereafter. Keep `left-key.json`, diagnostics and prompts hidden until both teachers have scored every pair independently. The candidate copy contains the verified working the teacher would see. Record missing papers as failures. Use 2 and 4 between the anchors. Record the affected part and time spent editing. Reject a wrong key, leak, copied material or unanswerable task regardless of the mean.

| Criterion | 1 | 3 | 5 | Left | Right |
| --- | --- | --- | --- | --- | --- |
| Specification fit | Outside selection | Minor drift | Every part in scope | | |
| Need for case | Decorative | Some links optional | Evidence changes answers, except pure recall | | |
| Wording | Ambiguous | Small clarification | One clear fair task | | |
| Difficulty | Wrong level | Uneven | Appropriate progression in time | | |
| Mark scheme | Misleading | Needs interpretation | Two markers can apply it consistently | | |
| Figures | Wrong or missing | Check units or rounding | Independently verified | | |
| Originality | Recognisable copy | Repetitive | Fresh and plausible | | |
| Would you use this tomorrow? | No | After edits | As printed | | |

Report paired differences, disagreement, repairs, failed requests, cost, time and hard defects by unit. Count failures. A single run is a pilot. No statistical claim about all papers follows from it.
