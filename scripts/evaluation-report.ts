import { writeFileSync } from "node:fs";
import { control, diagnose, seedFaults } from "./faults";
import { planPrompt, questionPrompt, remakePrompt, systemPrompt, versionBPlanPrompt, versionBQuestionPrompt, type VersionBOptions } from "../src/lib/ai/prompts";
import type { PaperContent, PaperRequest } from "../src/lib/papers/types";

export type Size = { name: string; questions: number; oldChars: number; newChars: number; remake: boolean };

export function evidence(dir: string, sizes: Size[], mock: PaperRequest, prior: PaperContent, changes: VersionBOptions) {
  const faults = seedFaults();
  const passed = faults.filter(row => row.caught).length;
  const clean = diagnose(control());
  const { req, plan } = control();
  const sections = [
    ["Stable system instructions", systemPrompt(req.subject)],
    ["Planning a full mock", planPrompt(mock)],
    ["Writing an original two-topic question", questionPrompt(req, plan, 0)],
    ["Writing an evaluation question", questionPrompt(req, plan, 2)],
    ["Extra instructions for a Version B plan", versionBPlanPrompt(changes, prior)],
    ["Extra instructions for a Version B question", versionBQuestionPrompt(changes, prior, 0)],
    ...["same", "easier", "harder", "different"].map(way => ["Replacing one question · " + way, remakePrompt(way, "(a) " + prior.questions[0].parts[0].text + " [4]")]),
  ];
  const prompts = [
    "# What the writer receives",
    "Full prompt examples using project-owned practice material. The planning and question examples illustrate different requests. The subject prefix stays fixed. Personal notes, names of classes and private edits stay out of these messages.",
    "The [templates](../src/lib/ai/prompts.ts) ask for the [structured fields](../src/lib/ai/schemas.ts). The system adds a list of failed checks for a single repair. The [comparison](evaluation.md) describes how to reproduce these prompts.",
    ...sections.map(([name, value]) => "## " + name + "\n\n```text\n" + value + "\n```"),
  ].join("\n\n") + "\n";
  const typical = (calls: number) => (calls * (4000 * 2 + 3000 * 10) / 1000000 * 79).toFixed(2);
  const high = (calls: number) => (calls * (8000 * 2.5 + 16000 * 10) / 1000000 * 79).toFixed(2);
  const all = sizes.reduce((total, row) => total + row.questions + Number(!row.remake), 0) * 2;
  const report = [
    "# Stage 2 · Offline comparison",
    "",
    "Run `npm run evaluate` with no key. This creates a private folder called `.evaluation`. Open each pair’s JSON to compare the entire baseline and candidate messages. The new prompt remains untested on live output. There are no model or teacher scores here.",
    "",
    "## Deliberate failures",
    "",
    `Caught **${passed} of ${faults.length}** for the intended reason. The unchanged paper produced ${clean.length} findings. Each test clones one original three-question, 32-mark paper, changes one thing and runs the same planning and question checks as the writer. A failure for the wrong reason counts as a miss. This exercise measures these particular faults, not a population error rate.`,
    "",
    "| Fault | Caught | Returned check |",
    "| --- | --- | --- |",
    ...faults.map(t => `| ${t.name} | ${t.caught ? "Yes" : "No"} | ${t.matched ?? "—"} |`),
    "",
    "## Old and new prompts on matched requests",
    "",
    "The baseline is frozen at 2324218. Offline question previews use the same fixture plan adapted to each schema. The old format can represent only the first table and one topic per question. Lengths count characters in the system prefix once plus the plan and question requests. They measure size, not quality or billable tokens.",
    "",
    "| Case | Old characters | New characters | Calls before repair | Typical pence | Higher pence with one repair | Planning seconds with repair |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ...sizes.map(row => {
      const calls = row.questions + Number(!row.remake);
      const timing = Number(!row.remake) * 40 + Math.ceil(row.questions / 8) * 55 + 60 + 10;
      return `| ${row.name} | ${row.oldChars} | ${row.newChars} | ${calls} | ${typical(calls)} | ${high(calls + 1)} | ${timing} |`;
    }),
    "",
    "### Assumptions",
    "",
    "Each ordinary call assumes 4,000 input and 3,000 output tokens. The higher scenario uses 8,000 input tokens charged at the five-minute cache write price and the full 16,000 output tokens. It includes a repair. Prices use the [reviewed rates](../assessment-evidence.md) at 79p per US dollar. These are planning scenarios. A particular prompt can be longer and a provider can bill a response that never reaches the app.",
    "",
    `With this question split, two writers would need ${all} calls before any repairs, about £${(Number(typical(all))/100).toFixed(2)}. At most 147 application calls in the approval-only pilot would cost about £${(Number(high(147))/100).toFixed(2)} under the higher assumptions. This includes 13 possible candidate repairs. Network retries are off in the pilot. Each live arm has a separate 270-second deadline.`,
    "",
    "A plan is budgeted 40 seconds, up to eight questions written side by side 55 seconds, one repair 60 seconds and local work 10 seconds. The longest planned path in this table is 165 seconds. Each question has its own repair. If one or two questions still fail, or up to a third of a longer paper, the writer keeps the rest and tries only those once more when at least 45 seconds remain. A paper with several faulty questions can therefore cost more than the single-repair figure. The app shares a 270-second deadline across the paper and limits each provider call to 80 seconds, leaving 30 seconds of a 300-second request for overhead. A slow dependency can still time out. Stub tests exercise that boundary and verify that the paper stays unpublished and the charge is returned. No live latency was measured.",
    "",
  ].join("\n");
  writeFileSync(dir + "/prompts.md", prompts);
  writeFileSync(dir + "/report.md", report);
  writeFileSync(dir + "/faults.json", JSON.stringify(faults, null, 2));
  console.log(`${passed}/${faults.length} seeded faults caught. Clean paper findings ${clean.length}.`);
  if (passed !== faults.length || clean.length) process.exitCode = 1;
}
