import { definition, unitDefinition } from "@/lib/curriculum/catalogue";
import { tablesFor, type DataTable, type PaperRequest } from "@/lib/papers/types";
import { describe, figureTitle, figuresOf } from "@/lib/figures";
import { drawnFigures, figureIssues, printsVisual, unusedLetters } from "@/lib/figures/issues";
import type { Original } from "../quality";
import { outlineIssues } from "../asked";
import { partDetails, type GeneratedQuestion, type Plan } from "../schemas";
import { visualKinds, type Kind } from "./visuals";
import { bandsFor, maxTariff, needsCheck, usesBands } from "./marking";
import { holds } from "./maths";
import { answerSections, printsAnswer } from "./printed";

const LABELS = "abcdefghijklmn";
const PAIRED_CODE = "ccea-software-systems-development";
const VISUAL = "(?:diagram|graph|photograph|photo|map|image|picture|chart|illustration|video|clip|recording|screenshot|drawing|figure|sketch)";
const MISSING_VISUAL = new RegExp(`\\b${VISUAL}s?\\b[^.?!\\n]{0,20}\\b(?:below|above|opposite|overleaf|shows?|shown|provided|supplied)\\b|\\b(?:look at|study|using|use|watch|listen to|from|in) the (?:\\w+ )?${VISUAL}\\b(?! (?:you|that you))|\\bfig(?:ure|\\.)\\s*\\d`, "i");
const EVERY_VISUAL = new RegExp(MISSING_VISUAL.source, "gi");
const POINTS_OUT = /\b(?:graph|chart|grid|axes|diagram|figure|circuit|sketch|drawing|shows?|shown|below|above)s?\b/i;
const LATEX = /\\(?:frac|sqrt|times|left|right|text|begin|cdot|pi|theta|leq|geq)\b|\$[^$\n]*[\\^_{][^$\n]*\$/;

function normal(s: string) {
  return s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
}

function badTable(t: DataTable) {
  return !t.caption.trim() || t.columns.length < 2 || !t.rows.length || t.rows.some((r) => r.length !== t.columns.length);
}

function sourceWords(cs: Plan["caseStudies"][number]) {
  return [cs.title, ...cs.body, ...tablesFor(cs).flatMap((t) => [t.caption, ...t.columns, ...t.rows.flat()]), ...figuresOf(cs).flatMap((f) => [figureTitle(f), describe(f)])].join("\n");
}

export function generalPlanIssues(req: PaperRequest, plan: Plan, original?: Original) {
  const subject = definition(req.subject);
  const unit = unitDefinition(req.subject, req.unit);
  if (!subject || !unit) return ["Unknown subject"];
  const errors = new Set<string>();
  const { outline, caseStudies } = plan;
  const a = original?.content;
  const mock = req.kind === "mock" && unit.mock && req.marks === unit.marks;
  const [min, max] = unit.sources;
  if (!plan.title.trim() || !plan.instructions.length || !outline.length || outline.length > 16) errors.add("Check title, instructions and question count");
  if (!a && (caseStudies.length > max || (mock && caseStudies.length < min))) errors.add(max ? `Use ${min} to ${max} sources` : "Use no sources");
  if (a && (a.questions.length !== outline.length || a.caseStudies.length !== caseStudies.length)) errors.add("Match Version A counts");
  if (mock && !a && outline.length !== unit.blueprint.length) errors.add("Match the mock structure");
  if (req.kind === "mock" && !a && req.marks !== unit.marks) errors.add("A full mock needs the marks of the live exam");
  if (!a && !mock && req.outline) for (const issue of outlineIssues(req, plan)) errors.add(issue);
  const titles = new Set<string>();
  for (const [i, cs] of caseStudies.entries()) {
    const words = sourceWords(cs);
    if (!cs.title.trim() || titles.has(cs.title)) errors.add("Give each source its own title");
    titles.add(cs.title);
    if (!cs.body.join("").trim() && !tablesFor(cs).length && !drawnFigures(cs.figures)) errors.add("Fill every source");
    if (tablesFor(cs).some(badTable)) errors.add("Use rectangular labelled tables");
    for (const issue of figureIssues(cs.figures)) errors.add(issue);
    if (LATEX.test(words)) errors.add("Use plain Unicode, not LaTeX");
    if (!outline.some((q) => q.caseStudyIndex >= i)) errors.add("Use every source");
    const old = a?.caseStudies[i];
    if (old && original?.options.newBusiness && normal(sourceWords(old)) === normal(words)) errors.add("Write a new source for Version B");
  }
  let total = 0;
  const seen = new Set<string>();
  for (const [i, q] of outline.entries()) {
    const index = q.caseStudyIndex;
    if (q.number !== i + 1 || !q.parts.length || q.parts.length > LABELS.length) errors.add("Check question numbers and part counts");
    if (!Number.isInteger(index) || index < -1 || index >= caseStudies.length) errors.add("Check caseStudyIndex");
    const old = a?.questions[i];
    if (old && old.parts.length !== q.parts.length) errors.add("Keep Version A parts");
    if (mock && !a && unit.blueprint[i]?.join() !== q.parts.map((p) => p.marks).join()) errors.add(`Match the marks for question ${i + 1}: ${unit.blueprint[i]?.join(", ")}`);
    for (const [j, p] of q.parts.entries()) {
      const { topic, commandWord } = partDetails(q, p);
      const where = `Q${q.number} part ${j + 1}`;
      total += p.marks;
      if (p.label !== `(${LABELS[j]})`) errors.add(`Check the label at ${where}`);
      if (!Number.isInteger(p.marks) || p.marks < 1 || (!mock && !a && p.marks > (req.kind === "quiz" ? 4 : maxTariff(subject, unit.code)))) errors.add(`Check the marks at ${where}`);
      if (!subject.commands.some((c) => c.toLowerCase() === commandWord.toLowerCase())) errors.add(`Use a permitted command word at ${where}`);
      if (!req.topics.includes(topic) || !unit.topics[topic]) errors.add("Use only selected topic names");
      if (!p.focus.trim() || seen.has(normal(p.focus))) errors.add("Give distinct focuses");
      seen.add(normal(p.focus));
      const prev = old?.parts[j];
      if (prev && (prev.label !== p.label || prev.marks !== p.marks || (prev.topic ?? old?.topic) !== topic || (prev.commandWord ?? commandWord) !== commandWord)) errors.add("Keep Version A labels, marks, topics and commands");
    }
  }
  if (total !== req.marks) errors.add(`Total was ${total}. Require ${req.marks}`);
  return [...errors];
}

function unbalanced(code: string) {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ")": "(", "]": "[", "}": "{" };
  const bare = code.replace(/"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\/\/.*|\/\*[\s\S]*?\*\//g, "");
  for (const c of bare) {
    if ("([{".includes(c)) stack.push(c);
    else if (pairs[c] && stack.pop() !== pairs[c]) return true;
  }
  return stack.length > 0;
}

function languages(listings: { language: string }[]) {
  return { csharp: listings.some((l) => /^c(#|\s*sharp)/i.test(l.language.trim())), java: listings.some((l) => /^java\b/i.test(l.language.trim())) };
}

export function generalQuestionIssues(req: PaperRequest, plan: Plan, index: number, g: GeneratedQuestion, avoid: string[] = []) {
  const subject = definition(req.subject);
  if (!subject) return ["Unknown subject"];
  const q = plan.outline[index];
  if (g.parts.length !== q.parts.length || g.markScheme.length !== q.parts.length) return ["Match part and scheme counts"];
  const errors = new Set<string>();
  const tables = g.tables ?? [];
  const listings = g.listings ?? [];
  if (req.includeModelAnswers !== Boolean(g.modelAnswer?.trim())) errors.add("Check model answer choice");
  if (tables.some(badTable)) errors.add("Use rectangular labelled tables");
  if (listings.some((l) => !l.code.trim() || !l.language.trim())) errors.add("Fill every listing and name its language");
  const asked = [g.stem ?? "", ...g.parts.map((p) => p.text)].join("\n");
  const everything = [asked, g.modelAnswer ?? "", ...(g.figures?.equations ?? []), ...g.markScheme.flatMap((m) => m.guidance)].join("\n");
  const kinds = visualKinds(subject);
  const printed = [g.figures, ...plan.caseStudies.map((c) => c.figures)];
  if ([...asked.matchAll(EVERY_VISUAL)].some((found) => !printsVisual(found[0], printed))) errors.add(kinds.length ? "Do not refer to a visual or recording that is not printed. Supply it in figures, or use words, a table or a listing" : "Do not refer to a visual or recording that is not printed. Use words, a table or a listing");
  for (const issue of figureIssues(g.figures)) errors.add(issue);
  if (Object.entries(g.figures ?? {}).some(([kind, list]) => list.length && !(kind === "extras" ? kinds.includes("drawings") : kinds.includes(kind as Kind)))) errors.add("Use only the kinds of figure this subject allows");
  if (drawnFigures(g.figures) && !POINTS_OUT.test(asked)) errors.add("Name the printed figure in the stem or a part");
  const unused = unusedLetters(g.figures, asked);
  if (unused.length) errors.add(`Use the letter ${unused[0]} from the diagram in the question, or leave it off the diagram`);
  if (LATEX.test(everything)) errors.add("Use plain Unicode, not LaTeX");
  if (/\btable (?:below|above)\b/i.test(asked) && !tables.length && !plan.caseStudies.some((c) => tablesFor(c).length)) errors.add("Supply the table the question mentions");
  if (/\b(?:code|listing) (?:below|above)\b/i.test(asked) && !listings.length) errors.add("Supply the code the question mentions");
  const paired = req.subject === PAIRED_CODE;
  const lopsided = (items: { language: string }[]) => {
    const found = languages(items);
    return found.csharp !== found.java;
  };
  if (paired && lopsided(listings)) errors.add("Give each code listing in both C# and Java");
  const sections = g.modelAnswer ? answerSections(g.modelAnswer, q.parts.map((p) => p.label)) : null;
  const seen = new Set(avoid.map(normal));
  for (const [i, p] of q.parts.entries()) {
    const { commandWord } = partDetails(q, p);
    const part = g.parts[i];
    const scheme = g.markScheme[i];
    const fail = (why: string) => errors.add(`${p.label} ${why}`);
    if ([part, scheme].some((x) => x.label !== p.label || x.marks !== p.marks)) fail("match labels and marks");
    if (!part.text.trim() || !part.text.toLowerCase().includes(commandWord.toLowerCase())) fail(`use the command word ${commandWord}`);
    if (!Number.isInteger(part.answerLines) || part.answerLines < 0 || part.answerLines > 60) fail("check answer space");
    if (/\s\[\d+\]$/.test(part.text.trim())) fail("leave marks out of the text");
    const key = normal(part.text);
    if (key.length > 25 && seen.has(key)) fail("replace repeated question");
    seen.add(key);
    if (!scheme.guidance.some((x) => x.trim())) fail("supply guidance");
    if (usesBands(subject, p.marks, commandWord)) {
      const bands = bandsFor(subject, p.marks);
      const wrong = bands.some((b, j) => {
        const l = scheme.levels?.[j];
        return !l?.descriptor.trim() || l.level !== b.level || l.marks.replace(/[-–]/g, "–") !== b.marks;
      });
      if (scheme.levels?.length !== bands.length || wrong || new Set(scheme.levels.map((l) => normal(l.descriptor))).size !== bands.length) fail("match bands and vary descriptors");
    } else {
      const steps = scheme.guidance.flatMap((line) => [...line.trim().matchAll(/\[(\d+)\]$/g)].map((m) => Number(m[1])));
      if (scheme.levels !== null || steps.some((n) => n <= 0) || steps.reduce((x, y) => x + y, 0) !== p.marks) fail(`make the [n] steps add to ${p.marks} and return null levels`);
    }
    const solutions = scheme.listings ?? [];
    if (solutions.some((l) => !l.code.trim() || !l.language.trim() || (/^(c#|java)$/i.test(l.language.trim()) && unbalanced(l.code)))) fail("correct the sample code");
    if (paired && lopsided(solutions)) fail("give the sample solution in both C# and Java");
    const checks = scheme.checks ?? [];
    if (needsCheck(commandWord) && !checks.length) fail("add a check for the answer");
    const answers = checks.flatMap((c) => {
      if (!holds(c)) fail(`correct the working or the check ${c.left} = ${c.right}`);
      else if (c.kind === "value" && /^[-−]?\d+(?:\.\d+)?$/.test(c.right.trim())) return [Number(c.right.trim().replace("−", "-"))];
      return [];
    }).filter((value) => value !== 0);
    const guidance = scheme.guidance.join("\n");
    for (const value of answers) if (!printsAnswer(guidance, value, part.text)) fail(`print the checked answer ${value} in the guidance`);
    const final = answers.at(-1);
    if (/^calculate$/i.test(commandWord) && final !== undefined && sections && !printsAnswer(sections[i], final, part.text)) fail(`reach the checked answer ${final} in the model answer`);
  }
  return [...errors];
}
