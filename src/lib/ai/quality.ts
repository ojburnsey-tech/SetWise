import { tablesFor, type PaperContent, type PaperRequest } from "@/lib/papers/types";
import { getProfile, getUnitProfile, levelBands, usesLevels } from "./profiles";
import { definition } from "@/lib/curriculum/catalogue";
import { generalPlanIssues, generalQuestionIssues } from "./general/quality";
import { partDetails, type GeneratedQuestion, type Plan } from "./schemas";
import type { VersionBOptions } from "./prompts";

type Source = Plan["caseStudies"][number];
type Calculation = NonNullable<GeneratedQuestion["markScheme"][number]["calculation"]>;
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

function validTariff(req: PaperRequest, command: string, marks: number) {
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
    if (!cs.body.join("").trim() || tablesFor(cs).length > 3) errors.add("Check case text and table count");
    for (const table of tablesFor(cs)) {
      if (!table.caption.trim() || table.columns.length < 2 || !table.rows.length || table.rows.some(r => r.length !== table.columns.length)) errors.add("Use rectangular labelled tables");
    }
    if (old) {
      const before = figures(sourceText(old)).sort().join("|");
      const after = figures(sourceText(cs)).sort().join("|");
      if (original?.options.newFigures ? before && before === after : before !== after) errors.add("Respect the Version B figure choice");
    }
  }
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
      if (!a && req.level === "AS" && topics.has(topic) && topics.size < req.topics.length) errors.add("Vary AS topics within each question");
      topics.add(topic);
      if (!p.focus.trim() || seen.has(normal(p.focus))) errors.add("Give distinct focuses");
      seen.add(normal(p.focus));
      if (commandWord === "Calculate" && (!cs || !tablesFor(cs).length)) errors.add("Give calculation inputs in tables");
      if (commandWord === "Evaluate" && (!p.evidenceFor?.trim() || !p.evidenceAgainst?.trim() || normal(p.evidenceFor) === normal(p.evidenceAgainst) || !cs?.body.join(" ").includes(p.evidenceFor) || !cs.body.join(" ").includes(p.evidenceAgainst))) errors.add("Include both distinct evaluation facts verbatim in the case");
      const prev = old?.parts[j];
      if (prev && (prev.label !== p.label || prev.marks !== p.marks || (prev.topic ?? old?.topic) !== topic || (prev.commandWord ?? (prev.originalText ?? prev.text).split(" ")[0]) !== commandWord)) errors.add("Keep Version A labels, marks, topics and commands");
    }
  }
  if (!a && req.kind === "quiz" && req.minutes === 10 && req.marks === 10 && (outline.flatMap(q => q.parts).length < 5 || outline.flatMap(q => q.parts).length > 8)) errors.add("Use five to eight retrieval parts");
  if (total !== req.marks) errors.add("Total was " + total + ". Require " + req.marks);
  return [...errors];
}

export function recompute(cs: Source, c: Calculation) {
  if (!Number.isInteger(c.decimals) || c.decimals < 0 || c.decimals > 3 || !c.unit.trim()) return NaN;
  const inputs = c.cells.map(({table,row,column}) => {
    const value = tablesFor(cs)[table]?.rows[row]?.[column]?.trim().replace(/^[£]|%$/g, "") ?? "";
    if (!/^-?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(value)) return NaN;
    return Number(value.replaceAll(",", ""));
  });
  const [a,b,d] = inputs;
  let raw: number;
  if (c.formula === "netPresentValue") {
    if (inputs.length < 3 || inputs.length % 2 === 0) return NaN;
    raw = -a;
    for (let i = 1; i < inputs.length; i += 2) raw += inputs[i] * inputs[i+1];
  } else if (c.formula === "breakEven") {
    raw = a / (b-d);
    if (inputs.length !== 3 || b <= d || !Number.isInteger(raw)) return NaN;
  } else {
    if (inputs.length !== 2) return NaN;
    raw = { difference: a-b, sum: a+b, product: a*b, ratio: a/b, percentage: 100*a/b, change: 100*(b-a)/a, margin: 100*(a-b)/a }[c.formula];
  }
  const factor = 10 ** c.decimals;
  return Math.sign(raw) * Math.round((Math.abs(raw) + Number.EPSILON * Math.abs(raw)) * factor) / factor;
}

export function questionIssues(req: PaperRequest, plan: Plan, index: number, g: GeneratedQuestion, avoid: string[] = []) {
  if (definition(req.subject)) return generalQuestionIssues(req, plan, index, g, avoid);
  const q = plan.outline[index];
  const cs = plan.caseStudies[q.caseStudyIndex];
  if (!cs || g.parts.length !== q.parts.length || g.markScheme.length !== q.parts.length) return ["Match case, part and scheme counts"];
  const errors = new Set<string>();
  if (req.includeModelAnswers !== Boolean(g.modelAnswer?.trim())) errors.add("Check model answer choice");
  const seen = new Set(avoid.map(normal));
  const allowed = new Set(figures(sourceText(cs)));
  if (figures(g.stem ?? "").some(n => !allowed.has(n))) errors.add("Remove unsupported stem figures");
  for (const [i,p] of q.parts.entries()) {
    const { commandWord } = partDetails(q,p);
    const part = g.parts[i];
    const scheme = g.markScheme[i];
    const fail = (why: string) => errors.add(p.label + " " + why);
    if ([part,scheme].some(x => x.label !== p.label || x.marks !== p.marks)) fail("match labels and marks");
    if (part.text.trim().split(/\s/)[0] !== commandWord || !Number.isInteger(part.answerLines) || part.answerLines < 2 || part.answerLines > 60) fail("check command or answer space");
    if (!["State","Identify"].includes(commandWord) && !part.text.includes(cs.title)) fail("name the business");
    if (figures(part.text).some(n => !allowed.has(n))) fail("use only case figures");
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
      const steps = scheme.guidance.flatMap(line => [...line.matchAll(/\[(\d+)\]/g)].map(m => Number(m[1])));
      if (scheme.levels !== null || steps.some(n => n <= 0) || steps.reduce((a,b) => a+b,0) !== p.marks) fail("correct step marks and remove levels");
      if (commandWord === "Explain" && p.marks === 4 && steps.join() !== "2,2") fail("use two steps worth two each");
    }
    if (commandWord === "Calculate") {
      const c = scheme.calculation;
      const result = c && recompute(cs,c);
      const printed = (s: string) => {
        const last = figures(s.replace(/\[\d+\]/g, "").replace(/[-−]£/g,"-")).at(-1);
        return last !== undefined && Number(last.replace("%","")) === result;
      };
      const section = g.modelAnswer?.split(p.label).at(-1)?.split(/\([a-h]\)/)[0];
      if (!c || (["percentage","change","margin"].includes(c.formula) && c.unit !== "%") || !Number.isFinite(result) || result !== c.answer || !printed(scheme.guidance.join(" ")) || (g.modelAnswer && !printed(section ?? ""))) fail("correct cell references, arithmetic and printed result");
    } else if (scheme.calculation) fail("remove calculation");
  }
  return [...errors];
}

export class QualityError extends Error {}

export async function checked<T>(write: (suffix: string) => Promise<T>, check: (value: T) => string[], budget: { repairs: number }) {
  const first = await write("");
  const issues = check(first);
  if (!issues.length) return first;
  if (budget.repairs < 1) throw new QualityError("Checks failed");
  budget.repairs--;
  const second = await write("\nReturn a complete replacement. Correct these faults: " + issues.join(". "));
  if (check(second).length) throw new QualityError("Checks failed after repair");
  return second;
}
