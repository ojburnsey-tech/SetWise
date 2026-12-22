# Compare paper writers

Run `npm run evaluate` offline for 13 matched request pairs in .evaluation. The original prompts, schemas and profiles are frozen from 2324218. Offline files contain the full system and request templates for each arm. Question requests depending on a fresh plan appear in live results. No canned demo output earns a score.

After explicit approval only, set ANTHROPIC_API_KEY privately and run `SETWISE_EVAL_APPROVED=yes npm run evaluate -- --live` in a POSIX shell. In PowerShell use `$env:SETWISE_EVAL_APPROVED="yes"; npm run evaluate -- --live`. Keep the model at claude-sonnet-5-6. Run in a clean worktree with no production settings. Local files are overwritten on each run. Archive privately before repeating.

Four unit mocks, a retrieval quiz, single-topic test, 37-mark test, calculation booklet, Version B and four replacements. Same inputs, model and 16,000 output limit. The original arm uses its original schemas. The candidate permits one quality repair per request. This compares two writing pipelines, not the isolated effect of wording. Both use the same diagnostic checks. Old outputs lack structured calculation and supporting evidence fields, so inspect those findings separately from actual mistakes. Never treat missing metadata as proof of poor content. Costs use the project's approximate 79p per dollar.

Budget for around 78 calls (19 per arm for mocks, 16 per arm for the other five plans and their questions, four per arm for replacements). At 4,000 input and 3,000 output tokens per call this is about $2.96. At most 147 application calls (9 plans with up to 6 questions, plus 4 replacements, times two, plus 13 repairs). At 8,000 input and 16,000 output tokens per call allowing for five-minute cache writes, about $26.46. Input length varies. This is a scenario, not a guaranteed bill. No live calls or teacher scores yet.

For each pair, conceal the arm names, alternate left and right, and have two teachers independently score each paper before discussion. Use 2 and 4 between the anchors. Record the affected part and time spent editing. Reject a wrong key, leak, copied material or unanswerable task regardless of the mean.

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
