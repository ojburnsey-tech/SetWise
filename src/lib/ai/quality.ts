import { getUnit } from "@/lib/curriculum";
import { refusesCalculation } from "@/lib/studio/preferences";
import { WriterError } from "./writer-error";
import { calculationFault, totalsAgree } from "./arithmetic";
import { tablesFor, type PaperContent, type PaperRequest } from "@/lib/papers/types";
import { outlineIssues } from "./asked";
import { getProfile, getUnitProfile, levelBands, usesLevels } from "./profiles";
import { definition } from "@/lib/curriculum/catalogue";
import { generalPlanIssues, generalQuestionIssues } from "./general/quality";
import { partDetails, type GeneratedQuestion, type Plan } from "./schemas";
import type { VersionBOptions } from "./prompts";

export { recompute } from "./arithmetic";

type Source = Plan["caseStudies"][number];
export type Original = { content: PaperContent; options: VersionBOptions };

function normal(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function figures(text: string) {
  return text.replace(/(?<=\d),(?=\d{3}\b)/g, "").match(/-?\d+(?:\.\d+)?%?/g) ?? [];
}

function sourceText(cs: Source) {
  return [cs.title, ...cs.body, ...tablesFor(cs).flatMap(t => [t.caption, ...t.columns, ...t.rows.flat()])].join(" ");
}

function containsWorking(text: string) {
  return /\d\s*[%£]?\s*(?:=|[+−×÷*/]|-(?=\s*£))\s*[-−£]?\s*\d/.test(text);
}

export function validTariff(req: PaperRequest, command: string, marks: number) {
  if (!Number.isInteger(marks) || marks < 1) return false;
  if (/^(Identify|State)$/.test(command)) return marks <= 2 && req.kind !== "mock";
  if (req.kind === "quiz" && marks > 4) return false;
  if (command === "Calculate") return marks >= 2 && marks <= 6;
  if (command === "Explain" && marks >= 2 && marks <= 4) return true;
  return getUnitProfile(req).tariffs.some(t => t.command === command && t.marks === marks);
}

export function planIssues(req: PaperRequest, plan: Plan, original?: Original) {
  if (definition(req.subject)) return generalPlanIssues(req, plan, original);
  const errors = new Set<string>();
  const { outline, caseStudies } = plan;
  if (!plan.title.trim() || !plan.instructions.length || !outline.length || outline.length > 6 || !caseStudies.length || caseStudies.length > 2) errors.add("Check title, instructions, case and question counts");
  const profile = getProfile(req.subject);
  const unit = getUnitProfile(req);
  const info = getUnit(req.subject, req.unit);
  if (info?.level !== req.level) errors.add("Match the selected level to the unit");
  if (plan.instructions.some(instruction => !instruction.trim())) errors.add("Supply complete instructions");
  if (!Number.isInteger(req.minutes) || req.minutes <= 0 || !Number.isInteger(req.marks) || req.marks <= 0) errors.add("Use positive whole marks and minutes");
  const a = original?.content;
  const mock = req.kind === "mock" && unit.blueprint.flatMap(q => q.parts).reduce((s,n) => s+n,0) === req.marks;
  if (mock && !a && (outline.length !== unit.blueprint.length || caseStudies.length !== new Set(unit.blueprint.map(q => q.caseStudy)).size)) errors.add("Match the mock structure");
  if (a && (a.questions.length !== outline.length || a.caseStudies.length !== caseStudies.length)) errors.add("Match Version A counts");
  const titles = new Set<string>();
  for (const [i, cs] of caseStudies.entries()) {
    const old = a?.caseStudies[i];
    const keep = old && !original?.options.newBusiness;
    if ((keep ? old.title !== cs.title : !profile.names.includes(cs.title) || a?.caseStudies.some(x => x.title === cs.title)) || titles.has(cs.title)) errors.add("Use the permitted fictional business titles");
    titles.add(cs.title);
    if (undeclaredFirm(withoutName(sourceText(cs), cs.title))) errors.add("Remove undeclared companies and links");
    if (!totalsAgree(cs) || containsWorking(sourceText(cs))) errors.add("Use raw inputs and check table totals");
    if (!outline.some(item => item.caseStudyIndex === i)) errors.add("Use every case");
    if (!cs.body.join(" ").includes(cs.title)) errors.add("Name the fictional business in the case text");
    if (!cs.body.join("").trim() || tablesFor(cs).length > 3) errors.add("Check case text and table count");
    for (const table of tablesFor(cs)) {
      if (!table.caption.trim() || table.columns.length < 2 || table.columns.some(column => !column.trim()) || !table.rows.length || table.rows.some(r => r.length !== table.columns.length)) errors.add("Use rectangular labelled tables");
    }
    if (old) {
      const before = figures(sourceText(old)).sort().join("|");
      const after = figures(sourceText(cs)).sort().join("|");
      if (original?.options.newFigures ? before && before === after : before !== after) errors.add("Respect the Version B figure choice");
    }
  }
  if (!a && req.kind === "mock" && info && req.marks !== info.examMarks) errors.add("A full mock needs the marks of the live exam");
  const asked = a || mock ? undefined : req.outline;
  for (const issue of asked ? outlineIssues(req, plan) : []) errors.add(issue);
  if (!a && !mock && !asked && refusesCalculation(req.focus) && outline.some(q => q.parts.some(p => partDetails(q, p).commandWord === "Calculate"))) errors.add("Use no Calculate parts, as the teacher asked");
  let total = 0;
  const seen = new Set<string>();
  for (const [i,q] of outline.entries()) {
    const cs = caseStudies[q.caseStudyIndex];
    if (q.number !== i + 1 || !cs || !q.parts.length || q.parts.length > 8) errors.add("Check sequence, part count and case index");
    const old = a?.questions[i];
    if (old && old.parts.length !== q.parts.length) errors.add("Keep Version A parts");
    if (mock && !a) {
      const blueprint = unit.blueprint[i];
      const marks = q.parts.map(p => p.marks).join(",");
      const split = req.level === "AS" && /^(4|2,2),(8|2,6),10,18$/.test(marks);
      if (blueprint?.caseStudy !== q.caseStudyIndex || (!split && blueprint?.parts.join(",") !== marks)) errors.add("Match the unit blueprint");
    }
    const topics = new Set<string>();
    for (const [j,p] of q.parts.entries()) {
      const { topic, commandWord } = partDetails(q,p);
      total += p.marks;
      if (p.label !== "(" + "abcdefgh"[j] + ")" || !validTariff(req,commandWord,p.marks)) errors.add("Check label, command and tariff at Q" + q.number + " part " + (j+1));
      if (!req.topics.includes(topic) || !unit.content[topic]) errors.add("Use only selected topic names");
      if (!a && !asked && req.level === "AS" && topics.has(topic) && topics.size < req.topics.length) errors.add("Vary AS topics within each question");
      topics.add(topic);
      if (!p.focus.trim() || seen.has(normal(p.focus))) errors.add("Give distinct focuses");
      seen.add(normal(p.focus));
      if (commandWord === "Calculate" && (!cs || !tablesFor(cs).length)) errors.add("Give calculation inputs in tables");
      if (commandWord === "Evaluate" && ((p.evidenceFor?.trim().split(/\s+/).length ?? 0) < 3 || (p.evidenceAgainst?.trim().split(/\s+/).length ?? 0) < 3 || !p.evidenceFor || !p.evidenceAgainst || normal(p.evidenceFor) === normal(p.evidenceAgainst) || !cs?.body.join(" ").includes(p.evidenceFor) || !cs.body.join(" ").includes(p.evidenceAgainst))) errors.add("Include both distinct evaluation facts verbatim in the case");
      const prev = old?.parts[j];
      if (prev && (prev.label !== p.label || prev.marks !== p.marks || (prev.topic ?? old?.topic) !== topic || (prev.commandWord ?? (prev.originalText ?? prev.text).split(" ")[0]) !== commandWord)) errors.add("Keep Version A labels, marks, topics and commands");
    }
  }
  if (!a && !asked && req.kind === "quiz" && req.minutes === 10 && req.marks === 10 && (outline.flatMap(q => q.parts).length < 5 || outline.flatMap(q => q.parts).length > 8)) errors.add("Use five to eight retrieval parts");
  if (total !== req.marks) errors.add("Total was " + total + ". Require " + req.marks);
  return [...errors];
}

const common = new Set("a an the from their had his her with and into are needs work they one two three four five six after used new based can ask factor effect benefit reason give should main risk business other about against more could help uses advantages disadvantage costs limited way identify explain analyse evaluate state calculate different using short long term such will have how what why this than about first decision".split(" "));

function vocabulary(text: string) {
  return (text.toLowerCase().match(/[\p{L}]+/gu) ?? [])
    .filter(word => word.length >= 3 && !common.has(word))
    .map(word => word.replace(/ies$/, "y").replace(/(?:ing|ed|s)$/, "").slice(0, 7))
    .filter(word => word.length > 2 && !common.has(word));
}

function matchesTopic(topic: string, detail: string, text: string) {
  const words = new Set(vocabulary(text));
  if (normal(text).includes(normal(topic))) return true;
  const keys = vocabulary(topic);
  if (keys.length && keys.every(k => words.has(k))) return true;
  return new Set(vocabulary(topic + " " + detail).filter(term => words.has(term))).size >= 2;
}

const CREDIT_STEP = /^[^\[\]]+\[\d+\]$/;
const CREDIT_NOTE = /^(?:Do not credit|Accept|Allow)\b[^\[\]]+$/;

function marked(guidance: string[]) {
  return guidance.every(line => CREDIT_STEP.test(line.trim()) || CREDIT_NOTE.test(line.trim()));
}

function withoutName(text: string, name: string) {
  return ["Limited", "Ltd", "plc", "PLC"].reduce((rest, kind) => rest.replaceAll(name + " " + kind, ""), text).replaceAll(name, "");
}

function undeclaredFirm(text: string) {
  return /\b(?:[\p{Lu}][\p{L}&'-]+\s+){1,4}(?:Ltd|plc|PLC|Inc|Limited|Corporation|LLC)\b/u.test(text) || /https?:\/\/|www\./i.test(text);
}

function unsupported(text: string, allowed: Set<string>) {
  const clean = text.replace(/\[\d+\]/g, "").replace(/\b(?:AO|AS|A)\d\b/gi, "");
  return figures(clean).some(n => !allowed.has(n)) || containsWorking(clean);
}

function answers(question: GeneratedQuestion) {
  const raw = question.modelAnswer?.trim() ?? "";
  const labels = Array.from(raw.matchAll(/\([a-h]\)/g));
  const ordered = labels.map(label => label[0]).join("") === question.parts.map(p => p.label).join("");
  if (!ordered || labels[0]?.index !== 0) return [];
  return labels.map((label, i) => raw.slice(label.index + 3, labels[i+1]?.index).trim());
}

export function questionIssues(req: PaperRequest, plan: Plan, index: number, g: GeneratedQuestion, avoid: string[] = []) {
  if (definition(req.subject)) return generalQuestionIssues(req, plan, index, g, avoid);
  const q = plan.outline[index];
  if (!q) return ["Unexpected question"];
  const cs = plan.caseStudies[q.caseStudyIndex];
  if (!cs || g.parts.length !== q.parts.length || g.markScheme.length !== q.parts.length) return ["Match case, part and scheme counts"];
  const errors = new Set<string>();
  if (req.includeModelAnswers !== Boolean(g.modelAnswer?.trim())) errors.add("Check model answer choice");
  const sections = answers(g);
  if (g.modelAnswer && (sections.length !== q.parts.length || sections.some(text => !text))) errors.add("Label every model answer part once and in order");
  const seen = new Set(avoid.map(normal));
  const allowed = new Set(figures(sourceText(cs)));
  if (unsupported(g.stem ?? "", allowed)) errors.add("Remove unsupported stem figures");
  for (const [i,p] of q.parts.entries()) {
    const { commandWord, topic } = partDetails(q,p);
    const part = g.parts[i];
    const scheme = g.markScheme[i];
    const fail = (why: string) => errors.add(p.label + " " + why);
    if ([part,scheme].some(x => x.label !== p.label || x.marks !== p.marks)) fail("match labels and marks");
    if (part.text.trim().split(/\s/)[0] !== commandWord || !Number.isInteger(part.answerLines) || part.answerLines < 2 || part.answerLines > 60) fail("check command or answer space");
    if (!["State","Identify"].includes(commandWord) && !part.text.includes(cs.title)) fail("name the business");
    if (unsupported(part.text, allowed)) fail("use only case figures");
    const guidance = scheme.guidance.join(" ");
    const descriptors = scheme.levels?.map(l => l.descriptor).join(" ") ?? "";
    if (unsupported(descriptors, allowed) || undeclaredFirm(withoutName(descriptors, cs.title))) fail("use only case details in level descriptors");
    const section = sections[i] ?? "";
    if (!matchesTopic(topic, getUnitProfile(req).content[topic] ?? "", part.text.replaceAll(cs.title, ""))) fail(`ask about the topic ${topic} in the question itself, using its own terms`);
    if (undeclaredFirm(withoutName([part.text, guidance, section, g.stem].join(" "), cs.title))) fail("remove undeclared companies");
    if (commandWord !== "Calculate") {
      if (unsupported(guidance + " " + section, allowed)) fail("remove invented figures from guidance or the model answer");
      if (/\b(?:calculate|work out|compute)\b/i.test(part.text) || /\d\s*(?:=|×|÷|\+|\*)\s*\d/.test(guidance + section)) fail("use a separate structured calculation");
    }
    if (commandWord === "Evaluate") {
      const facts = [p.evidenceFor, p.evidenceAgainst].filter(Boolean) as string[];
      if (facts.some(fact => !normal(guidance).includes(normal(fact)) || (g.modelAnswer && !normal(section).includes(normal(fact))))) {
        fail("support both sides with the planned evidence in guidance and the model answer");
      }
    }
    if (seen.has(normal(part.text))) fail("replace repeated question");
    seen.add(normal(part.text));
    if (!scheme.guidance.some(x => x.trim())) fail("supply guidance");
    if (usesLevels(p.marks,commandWord)) {
      const bands = levelBands(getProfile(req.subject),p.marks);
      if (scheme.levels?.length !== bands.length || bands.some((b,j) => {
        const l = scheme.levels?.[j];
        return !l?.descriptor.trim() || l.level !== b.level || l.marks.replace(/[-–]/g,"–") !== b.marks;
      }) || new Set(scheme.levels?.map(l => normal(l.descriptor))).size !== bands.length) fail("match bands and vary descriptors");
    } else {
      if (!marked(scheme.guidance)) fail("end each credit step with one mark allocation. Only a line starting Do not credit, Accept or Allow may go without one, and never last in a calculation");
      const steps = scheme.guidance.flatMap(line => [...line.matchAll(/\[(\d+)\]/g)].map(m => Number(m[1])));
      if (scheme.levels !== null || steps.some(n => n <= 0) || steps.reduce((a,b) => a+b,0) !== p.marks) fail("correct step marks and remove levels");
      if (commandWord === "Explain" && p.marks === 4 && steps.join() !== "2,2") fail("use two steps worth two each");
    }
    if (commandWord === "Calculate") {
      const c = scheme.calculation;
      const fault = c ? calculationFault(cs, c, part.text, scheme.guidance, g.modelAnswer ? section : undefined) : "fill the calculation field";
      if (fault) fail("correct arithmetic, cell references, precision, working and printed unit, because " + fault);
    } else if (scheme.calculation) fail("remove calculation");
  }
  return [...errors];
}

export class QualityError extends Error {}

export async function checked<T>(write: (suffix: string) => Promise<T>, check: (value: T) => string[], budget: { repairs: number }) {
  let issues: string[];
  try {
    const first = await write("");
    issues = check(first);
    if (!issues.length) return first;
  } catch (error) {
    if (!(error instanceof WriterError) || !error.malformed) throw error;
    issues = ["The completed answer did not match the required structure. Supply every field exactly as requested."];
  }
  if (budget.repairs < 1) throw new QualityError("Checks failed");
  budget.repairs--;
  const second = await write("\nReturn a complete replacement. Correct these faults: " + issues.join(". "));
  if (check(second).length) throw new QualityError("Checks failed after repair");
  return second;
}
