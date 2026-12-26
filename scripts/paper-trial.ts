import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as z from "zod/v4";
import { getSubject, getUnit } from "@/lib/curriculum";
import { definition } from "@/lib/curriculum/catalogue";
import { renderPdf } from "@/lib/export/pdf";
import { MINIMAL } from "@/lib/templates";
import { tablesFor, type PaperContent, type PaperKind, type PaperRequest } from "@/lib/papers/types";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { planSchemaFor, questionSchemaFor } from "@/lib/ai/general/visuals";
import { describe, figureTitle, figuresOf, type HasFigures } from "@/lib/figures";
import { planPrompt, questionPrompt, systemPrompt } from "@/lib/ai/prompts";
import { planIssues, questionIssues } from "@/lib/ai/quality";
import { planSchema, questionSchema, type GeneratedQuestion, type Plan } from "@/lib/ai/schemas";

type Case = [subject: string, unit: string, kind: PaperKind, marks: number, minutes: number, topics?: number[]];

const CASES: Record<string, Case> = {
  "ssd-as": ["ccea-software-systems-development", "AS 1", "class-test", 40, 45, [0, 3, 5]],
  "ssd-a2": ["ccea-software-systems-development", "A2 1", "class-test", 40, 45, [1, 4, 6]],
  "business-as": ["ccea-business", "AS 1", "class-test", 40, 45, [3, 4, 5]],
  "business-a2": ["ccea-business", "A2 1", "class-test", 45, 60, [0, 2, 3]],
  "business-gcse": ["ccea-gcse-business-studies", "Unit 1", "class-test", 40, 40, [2, 6, 9]],
  "business-gcse-quiz": ["ccea-gcse-business-studies", "Unit 2", "quiz", 10, 10, [0, 4]],
  "maths-gcse": ["ccea-gcse-mathematics", "M4 Higher", "class-test", 40, 45, [0, 4, 8, 11]],
  "maths-as": ["ccea-mathematics", "AS 1", "class-test", 40, 45, [0, 3, 6]],
  "physics-gcse": ["ccea-gcse-physics", "Unit 1 Higher", "class-test", 40, 35, [0, 1]],
  "physics-as": ["ccea-physics", "AS 1", "class-test", 40, 45, [2, 6, 8]],
  "chemistry-gcse": ["ccea-gcse-chemistry", "Unit 2 Higher", "class-test", 40, 40, [1, 3, 5]],
  "chemistry-a2": ["ccea-chemistry", "A2 1", "class-test", 40, 45, [1, 3, 5]],
  "biology-gcse": ["ccea-gcse-biology", "Unit 1 Foundation", "class-test", 30, 30, [0, 2, 4]],
  "biology-as": ["ccea-biology", "AS 1", "class-test", 40, 45, [1, 3, 5]],
  "geography-gcse": ["ccea-gcse-geography", "Unit 1", "class-test", 40, 40, [0, 3]],
  "geography-as": ["ccea-geography", "AS 2", "class-test", 40, 40, [1, 3]],
  "history-gcse": ["ccea-gcse-history", "Unit 1 Germany and 1965–1998", "class-test", 40, 50, [1, 7]],
  "history-as": ["ccea-history", "AS 1 Option 5", "class-test", 30, 45, [0, 1]],
  "literature-gcse": ["ccea-gcse-english-literature", "Unit 1", "class-test", 40, 60, [0]],
  "french-gcse": ["ccea-gcse-french", "Unit 4 Higher", "class-test", 30, 35, [0, 1]],
  "economics-as": ["ccea-economics", "AS 1", "class-test", 40, 45, [1, 3, 4]],
  "economics-a2": ["ccea-economics", "A2 1", "class-test", 45, 60, [0, 2, 4]],
  "digital-gcse": ["ccea-gcse-digital-technology", "Unit 1", "class-test", 40, 30, [0, 3, 6]],
  "digital-gcse-mock": ["ccea-gcse-digital-technology", "Unit 4", "mock", 120, 90],
};

const [command, name] = process.argv.slice(2);
const dir = `.evaluation/trial/${name}`;
const read = <T>(file: string) => JSON.parse(readFileSync(`${dir}/${file}`, "utf8")) as T;
const save = (file: string, data: unknown) => writeFileSync(`${dir}/${file}`, typeof data === "string" ? data : JSON.stringify(data, null, 2));

function request(): PaperRequest {
  const found = CASES[name];
  if (!found) throw new Error(`Choose a case: ${Object.keys(CASES).join(", ")}`);
  const [subject, code, kind, marks, minutes, picks] = found;
  const unit = getUnit(subject, code);
  if (!unit) throw new Error(`No unit ${code}`);
  return { board: "CCEA", subject, level: unit.level, unit: code, topics: picks ? picks.map((i) => unit.topics[i]) : unit.topics, kind, marks, minutes, includeModelAnswers: true };
}

function brief(system: string, prompt: string, schema: z.ZodType, target: string) {
  return `<system>\n${system}\n</system>\n\n<user>\n${prompt}\n</user>\n\n<output>\nSave one JSON object to ${target}, matching this schema exactly.\n${JSON.stringify(z.toJSONSchema(schema))}\n</output>\n`;
}

function log(stage: string, issues: string[]) {
  const past = existsSync(`${dir}/log.json`) ? read<{ stage: string; issues: string[] }[]>("log.json") : [];
  save("log.json", [...past, { stage, issues }]);
}

function check<T>(schema: z.ZodType, file: string, issues: (value: T) => string[]) {
  let value: T;
  try {
    value = schema.parse(read(file)) as T;
  } catch (e) {
    return { issues: [`${file} does not match the schema: ${(e as Error).message.slice(0, 600)}`] };
  }
  return { value, issues: issues(value) };
}

function pupilText(c: PaperContent) {
  const tables = (list: { caption: string; columns: string[]; rows: string[][] }[]) => list.flatMap((t) => [t.caption, t.columns.join(" | "), ...t.rows.map((r) => r.join(" | ")), ""]);
  const drawn = (of: HasFigures) => figuresOf(of).flatMap((f) => [`[${figureTitle(f) || "Equation"}: ${describe(f)}]`, ""]);
  return [
    c.title, `${c.unitLabel}. ${c.minutes} minutes, ${c.totalMarks} marks`, ...c.instructions, "",
    ...c.caseStudies.flatMap((s) => [s.title, ...s.body, ...tables(tablesFor(s)), ...drawn(s)]),
    ...c.questions.flatMap((q) => [
      `Question ${q.number}`, q.stem ?? "", ...tables(q.tables ?? []), ...drawn(q), ...(q.listings ?? []).flatMap((l) => [`${l.title} (${l.language})`, l.code]),
      ...q.parts.map((p) => `${p.label} ${p.text} [${p.marks}]`), "",
    ]),
  ].join("\n");
}

async function main() {
  const req = request();
  const general = Boolean(definition(req.subject));
  const plans = general ? planSchemaFor(req.subject) : planSchema;
  const questions = general ? questionSchemaFor(req.subject) : questionSchema;
  const system = systemPrompt(req.subject);
  mkdirSync(dir, { recursive: true });
  if (command === "start") {
    save("request.json", req);
    save("plan.txt", brief(system, planPrompt(req), plans, `${dir}/plan.json`));
    return console.log(`Read ${dir}/plan.txt`);
  }
  const { value: plan, issues } = check<Plan>(plans, "plan.json", (p) => planIssues(req, p));
  if (command === "plan" || !plan || issues.length) {
    log("plan", issues);
    if (issues.length || !plan) return console.log("Rejected:\n" + issues.join("\n"));
    plan.outline.forEach((_, i) => save(`question-${i + 1}.txt`, brief(system, questionPrompt(req, plan, i), questions, `${dir}/question-${i + 1}.json`)));
    return console.log(`Accepted. Read question-1.txt to question-${plan.outline.length}.txt`);
  }
  const written: GeneratedQuestion[] = [];
  const avoid: string[] = [];
  let failed = false;
  plan.outline.forEach((_, i) => {
    const result = check<GeneratedQuestion>(questions, `question-${i + 1}.json`, (g) => questionIssues(req, plan, i, g, avoid));
    log(`question ${i + 1}`, result.issues);
    if (result.issues.length) {
      failed = true;
      console.log(`question-${i + 1}.json rejected:\n${result.issues.join("\n")}`);
    }
    if (!result.value) return;
    written.push(result.value);
    avoid.push(...result.value.parts.map((p) => p.text));
  });
  if (failed) return;
  const content = assemble(req, plan, written);
  const final = publicationIssues(req, plan, written, content);
  log("paper", final);
  if (final.length) return console.log("Paper rejected:\n" + final.join("\n"));
  save("content.json", content);
  save("pupil.txt", pupilText(content));
  save("scheme.json", content.questions.map((q) => ({ number: q.number, markScheme: q.markScheme, modelAnswer: q.modelAnswer })));
  const pdf = await renderPdf({ content, style: MINIMAL, levelLabel: req.level, subjectLabel: getSubject(req.subject)!.name, what: "both" });
  writeFileSync(`${dir}/paper.pdf`, new Uint8Array(pdf));
  console.log("Accepted. The paper is finished.");
}

void main();
