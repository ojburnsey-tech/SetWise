import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import * as z from "zod/v4";
import { getSubject, getUnit } from "@/lib/curriculum";
import { definition } from "@/lib/curriculum/catalogue";
import { renderPdf } from "@/lib/export/pdf";
import { MINIMAL } from "@/lib/templates";
import { tablesFor, type PaperContent, type PaperKind, type PaperRequest } from "@/lib/papers/types";
import { assemble, publicationIssues } from "@/lib/ai/assembly";
import { sampleFor, SAMPLES, type Sample } from "@/lib/ai/samples";
import { planSchemaFor, questionSchemaFor } from "@/lib/ai/general/visuals";
import { describe, figureTitle, figuresOf, type HasFigures } from "@/lib/figures";
import { planPrompt, questionPrompt, remakePrompt, systemPrompt, versionBPlanPrompt, versionBQuestionPrompt } from "@/lib/ai/prompts";
import { planIssues, questionIssues, type Original } from "@/lib/ai/quality";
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
  "business-as2": ["ccea-business", "AS 2", "class-test", 40, 45, [2, 8, 9]],
  "business-a22": ["ccea-business", "A2 2", "class-test", 45, 60, [0, 3, 7]],
  "double-award-biology": ["ccea-gcse-science-double-award", "Unit B1 Higher", "class-test", 40, 40, [1, 3, 6]],
  "double-award-chemistry": ["ccea-gcse-science-double-award", "Unit C1 Higher", "class-test", 40, 40, [0, 1, 7]],
  "double-award-physics": ["ccea-gcse-science-double-award", "Unit P1 Higher", "class-test", 40, 40, [2, 3, 4]],
  "chemistry-gcse-unit1": ["ccea-gcse-chemistry", "Unit 1 Higher", "class-test", 40, 40, [1, 5, 6]],
  "physics-gcse-unit2": ["ccea-gcse-physics", "Unit 2 Higher", "class-test", 40, 35, [0, 1, 2]],
  "maths-gcse-m3": ["ccea-gcse-mathematics", "M3 Higher", "class-test", 40, 45, [3, 4, 13, 14]],
  "maths-gcse-m2": ["ccea-gcse-mathematics", "M2 Foundation", "class-test", 40, 45, [1, 3, 7, 9]],
  "geography-gcse-unit2": ["ccea-gcse-geography", "Unit 2", "class-test", 40, 40, [0, 2, 4]],
  "life-and-work-gcse": ["ccea-gcse-learning-for-life-and-work", "Unit 2", "class-test", 30, 30, [0, 3, 5]],
  "religious-studies-gcse": ["ccea-gcse-religious-studies", "Unit 6", "class-test", 40, 40, [0, 1, 4]],
  "physical-education-gcse": ["ccea-gcse-physical-education", "Component 1", "class-test", 40, 40, [0, 1, 4]],
  "english-language-gcse": ["ccea-gcse-english-language", "Unit 1", "class-test", 40, 45, [1, 2, 3]],
  "spanish-gcse": ["ccea-gcse-spanish", "Unit 4 Higher", "class-test", 30, 35, [0, 1]],
  "politics-as": ["ccea-government-and-politics", "AS 1", "class-test", 40, 50, [0, 1]],
  "health-as": ["ccea-health-and-social-care", "AS 3", "class-test", 40, 45, [0, 1, 2]],
  "drama-gcse": ["ccea-gcse-english-literature", "Unit 2", "class-test", 40, 60, [1]],
};

const VERSION_B = "-version-b";
const REMADE = "-remade";
const [command, name] = process.argv.slice(2);
const dir = `.evaluation/trial/${name}`;
const read = <T>(file: string) => JSON.parse(readFileSync(`${dir}/${file}`, "utf8")) as T;
const save = (file: string, data: unknown) => writeFileSync(`${dir}/${file}`, typeof data === "string" ? data : JSON.stringify(data, null, 2));

function request(): PaperRequest {
  const found = CASES[name?.replace(VERSION_B, "").replace(REMADE, "")];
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

function saveForAnswering(folder: string, content: PaperContent) {
  mkdirSync(folder, { recursive: true });
  writeFileSync(`${folder}/pupil.txt`, pupilText(content));
  writeFileSync(`${folder}/scheme.json`, JSON.stringify(content.questions.map((q) => ({ number: q.number, markScheme: q.markScheme, modelAnswer: q.modelAnswer })), null, 2));
}

function printed({ subject, unit, kind, marks, minutes, plan, questions }: Sample) {
  const known = getUnit(subject, unit);
  if (!known) throw new Error(`No unit ${unit}`);
  const topics = [...new Set(plan.outline.flatMap((q) => q.parts.map((p) => p.topic ?? "")))];
  return assemble({ board: "CCEA", subject, level: known.level, unit, topics, kind, marks, minutes, includeModelAnswers: true }, plan, questions);
}

function saveSamples() {
  for (const sample of SAMPLES) saveForAnswering(`.evaluation/samples/${sample.subject}-${sample.unit.replaceAll(" ", "-")}`, printed(sample));
}

function stored(req: PaperRequest) {
  const sample = sampleFor(req.subject, req.unit);
  if (!sample) throw new Error("Store the first version of this paper first");
  return name.endsWith(VERSION_B + REMADE) ? { ...sample, ...sample.versionB } : sample;
}

function firstVersion(req: PaperRequest): Original | undefined {
  if (!name.endsWith(VERSION_B)) return undefined;
  const sample = stored(req);
  return { content: printed(sample), options: { newBusiness: true, newFigures: true, newProducts: false } };
}

async function main() {
  if (command === "samples") return saveSamples();
  const req = request();
  const general = Boolean(definition(req.subject));
  const plans = general ? planSchemaFor(req.subject) : planSchema;
  const questions = general ? questionSchemaFor(req.subject) : questionSchema;
  const system = systemPrompt(req.subject);
  const original = firstVersion(req);
  mkdirSync(dir, { recursive: true });
  if (command === "start") {
    save("request.json", req);
    if (name.endsWith(REMADE)) {
      save("plan.json", stored(req).plan);
      return console.log(`Run plan ${name}`);
    }
    save("plan.txt", brief(system, planPrompt(req) + (original ? "\n" + versionBPlanPrompt(original.options, original.content, general) : ""), plans, `${dir}/plan.json`));
    return console.log(`Read ${dir}/plan.txt`);
  }
  const current = name.endsWith(REMADE) ? stored(req).questions : undefined;
  const extra = (i: number) => {
    if (original) return "\n" + versionBQuestionPrompt(original.options, original.content, i, general);
    return current ? "\n" + remakePrompt("different", current[i].parts.map((p) => `${p.label} ${p.text} [${p.marks}]`).join("\n"), general) : "";
  };
  const { value: plan, issues } = check<Plan>(plans, "plan.json", (p) => planIssues(req, p, original));
  if (command === "plan" || !plan || issues.length) {
    log("plan", issues);
    if (issues.length || !plan) return console.log("Rejected:\n" + issues.join("\n"));
    plan.outline.forEach((_, i) => save(`question-${i + 1}.txt`, brief(system, questionPrompt(req, plan, i) + extra(i), questions, `${dir}/question-${i + 1}.json`)));
    return console.log(`Accepted. Read question-1.txt to question-${plan.outline.length}.txt`);
  }
  const written: GeneratedQuestion[] = [];
  const avoid = (original?.content.questions ?? current ?? []).flatMap((q) => q.parts.map((p) => p.text));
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
  const final = publicationIssues(req, plan, written, content, original);
  log("paper", final);
  if (final.length) return console.log("Paper rejected:\n" + final.join("\n"));
  save("content.json", content);
  saveForAnswering(dir, content);
  const pdf = await renderPdf({ content, style: MINIMAL, levelLabel: req.level, subjectLabel: getSubject(req.subject)!.name, what: "both" });
  writeFileSync(`${dir}/paper.pdf`, new Uint8Array(pdf));
  console.log("Accepted. The paper is finished.");
}

void main();
