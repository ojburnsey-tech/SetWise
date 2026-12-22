import { mkdirSync, writeFileSync } from "node:fs";
import { randomInt } from "node:crypto";
import { reviewText } from "./review-pack";
import { isDemoMode, model, structured } from "../src/lib/ai/claude";
import { planIssues, questionIssues, checked } from "../src/lib/ai/quality";
import * as current from "../src/lib/ai/prompts";
import * as baseline from "./baseline/prompts";
import { planSchema, questionSchema, type Plan, type GeneratedQuestion } from "../src/lib/ai/schemas";
import * as old from "./baseline/schemas";
import { getUnitProfile } from "../src/lib/ai/profiles";
import type { PaperRequest, PaperContent } from "../src/lib/papers/types";

import { assemble, publicationIssues } from "../src/lib/ai/assembly";
import { demoPlan, demoQuestion } from "../src/lib/ai/demo";
import { tablesFor } from "../src/lib/papers/types";
import { evidence, type Size } from "./evaluation-report";

const live = process.argv.includes("--live");
const dir = live ? ".evaluation/live-" + Date.now() : ".evaluation";
const choices = { newBusiness: true, newFigures: true, newProducts: true };
const base: PaperRequest = { board: "CCEA", subject: "ccea-business", unit: "AS 1", level: "AS", topics: ["Motivation"], kind: "class-test", marks: 4, minutes: 5, includeModelAnswers: true };
const prior: PaperContent = {
  title: "Workshop pay", unitLabel: "AS 1", instructions: ["Answer the question."], minutes: 5, totalMarks: 4,
  caseStudies: [{ title: "Keldoran", body: ["Keldoran makes doors. Assembly staff earn £12 per hour. Some work in teams. Supervisors want to link pay to output."] }],
  questions: [{ number: 1, topic: "Motivation", commandWord: "Explain", caseStudyIndex: 0, parts: [{ label: "(a)", marks: 4, answerLines: 8, text: "Explain one way piece rate could motivate staff at Keldoran." }], markScheme: [] }],
};
const fixed: Plan = {
  title: prior.title, instructions: prior.instructions, caseStudies: prior.caseStudies,
  outline: [{ number: 1, topic: "Motivation", commandWord: "Explain", caseStudyIndex: 0, parts: [{ label: "(a)", marks: 4, focus: prior.questions[0].parts[0].text }] }],
};

const cases: [string, PaperRequest][] = ["AS 1","AS 2","A2 1","A2 2"].map(unit => {
  const as = unit.startsWith("AS");
  const topics = Object.keys(getUnitProfile({ ...base,unit }).content);
  return [unit, { ...base, unit, level: unit.slice(0,2), topics, kind: "mock", marks: as ? 80 : 90, minutes: as ? 90 : 120 }];
});
cases.push(
  ["quiz", { ...base, kind: "quiz", marks: 10, minutes: 10, includeModelAnswers: false, topics: ["Motivation","Quality management"] }],
  ["single", { ...base, marks: 22, minutes: 25 }],
  ["odd", { ...base, level: "A2", unit: "A2 1", marks: 37, minutes: 50, topics: ["Sources of finance","Business objectives"] }],
  ["figures", { ...base, kind: "booklet", unit: "AS 2", marks: 30, minutes: 40, topics: ["Break-even analysis","Cash flow"], focus: "Prioritise calculations." }],
  ["version", base],
);
for (const way of ["same","easier","harder","different"]) cases.push([way, base]);

function save(name: string, data: unknown) {
  writeFileSync(dir + "/" + name + ".json", JSON.stringify(data,null,2));
}

function previousPlan(plan: Plan): old.Plan {
  return {
    title: plan.title, instructions: plan.instructions,
    caseStudies: plan.caseStudies.map(cs => ({ title: cs.title, body: cs.body, data: tablesFor(cs)[0] ?? null })),
    outline: plan.outline.map(q => ({
      ...q, topic: q.topic ?? q.parts[0].topic ?? "", commandWord: q.commandWord ?? q.parts[0].commandWord ?? "",
      parts: q.parts.map(p => ({ label: p.label, marks: p.marks, focus: (p.commandWord ? p.commandWord + " " : "") + p.focus })),
    })),
  };
}

async function run() {
  if (live && (isDemoMode() || model() !== "claude-sonnet-5-6" || process.env.SETWISE_EVAL_APPROVED !== "yes")) throw new Error("Live comparison needs approval, the fixed model and a real key.");
  if (live && (isDemoMode() || model() !== "claude-sonnet-5-5" || process.env.SETWISE_EVAL_APPROVED !== "yes" || process.env.DATABASE_URL)) {
    throw new Error("Live comparison needs approval, the fixed model, an isolated environment and a real key.");
  }
  mkdirSync(dir,{recursive:true});
  const first = live ? randomInt(2) : 0;
  const key: Record<string, string> = {};
  if (live) mkdirSync(dir + "/review");
  let reserved = 0;
  let calls = 0;
  const reserve = async (maximum: number) => {
    if (calls >= 147 || reserved + maximum > 2500) throw new Error("Comparison limit reached");
    calls++;
    reserved += maximum;
    return async (actual: number) => { reserved += actual - maximum; };
  };
  const summary = [];
  const sizes: Size[] = [];
  for (const [name,req] of cases) {
    const remake = ["same","easier","harder","different"].includes(name);
    const version = name === "version";
    const original = version ? {content:prior,options:choices} : undefined;
    const fixture = remake ? fixed : demoPlan(req, version ? 7 : 0, original);
    const sideBySide = [];
    const left = (first + sizes.length) % 2;
    key[name] = left ? "candidate" : "baseline";
    for (const [arm,prompt] of [baseline,current].entries()) {
      const system = prompt.systemPrompt(req.subject);
      const planText = prompt.planPrompt(req) + (version ? "\n" + prompt.versionBPlanPrompt(choices,prior) : "");
      const extra = remake ? prompt.remakePrompt(name, "(a) " + prior.questions[0].parts[0].text + " [4]") : "";
      const budget = { repairs: arm };
      const issues: string[] = [];
      const started = Date.now();
      const usage = { pence: 0, deadline: started + 270000, reserve, retries: 0 };
      const questions: GeneratedQuestion[] = [];
      const requests: string[] = [];
      let review = "This paper could not be completed. Record the failure.";
      let plan: Plan = fixture;
      let error = false;
      try {
        if (live && !remake) {
          plan = arm ? await checked<Plan>(s => structured(planSchema,system,planText+s,16000,usage), p => planIssues(req,p,original), budget)
            : await structured(old.planSchema,system,planText,16000,usage);
          issues.push(...planIssues(req,plan,original));
        }
        if (!plan.outline.length || plan.outline.length > 6) throw new Error("Question count");
        const avoid = version || remake ? [prior.questions[0].parts[0].text] : [];
        for (let i=0;i<plan.outline.length;i++) {
          const outline = live ? plan as old.Plan : previousPlan(plan);
          const text = (arm ? current.questionPrompt(req,plan,i) : baseline.questionPrompt(req,outline,i)) + "\n" + (version ? prompt.versionBQuestionPrompt(choices,prior,i) : extra);
          requests.push(text);
          if (!live) continue;
          const result = arm ? await checked(s => structured(questionSchema,system,text+s,16000,usage), g => questionIssues(req,plan,i,g,avoid), budget) :
            await structured(old.questionSchema,system,text,16000,usage).then(g => ({ ...g, markScheme:g.markScheme.map(m => ({ ...m, calculation:null })) }));
          issues.push(...questionIssues(req,plan,i,result,avoid));
          questions.push(result);
          avoid.push(...result.parts.map(p => p.text));
        }
        if (arm && !remake) {
          const items = live ? questions : fixture.outline.map((_, i) => demoQuestion(fixture, i, req.includeModelAnswers));
          const paper = assemble(req, plan, items);
          issues.push(...publicationIssues(req, plan, items, paper, original));
        }
        if (arm && issues.length) error = true;
        if (live && !error) review = reviewText(req, plan, questions, Boolean(arm));
      } catch (cause) {
        error = true;
        issues.push(cause instanceof Error && cause.name !== "Error" ? cause.name : "Generation or validation failed");
      }
      if (live) writeFileSync(dir + "/review/" + name + (arm === left ? "-left.txt" : "-right.txt"), review);
      sideBySide.push({ arm:arm ? "candidate" : "baseline", system, planText:remake ? undefined : planText, requests, plan: live ? plan : undefined, questions, issues });
      summary.push({ name,arm,live,error,issues,ms:Date.now()-started,pence:usage.pence,repairs:arm-budget.repairs });
    }
    const lengths = sideBySide.map(side => side.system.length + (side.planText?.length ?? 0) + side.requests.join("").length);
    sizes.push({ name, questions: fixture.outline.length, oldChars: lengths[0], newChars: lengths[1], remake });
    save(name,{req,model:model(),live,sideBySide});
  }
  save("summary",summary);
  if (live) save("left-key",key);
  if (!live) evidence(dir, sizes, cases[0][1], prior, choices);
  console.log(cases.length + " pairs. " + (live ? `${calls} calls. Inspect scores and failures in ${dir}.` : "Prompts and local fixtures only. No API calls."));
  if (summary.some(x => x.error)) {
    console.error("Investigate", summary.filter(x => x.error).map(x => x.name + "/" + x.arm));
    process.exitCode = 1;
  }
}

void run();
