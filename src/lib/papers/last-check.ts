import { figureFaults } from "@/lib/figures/issues";
import { figuresOf } from "@/lib/figures/types";
import { draftFor, markProblem } from "@/lib/studio/editing";
import { writtenLines } from "./space";
import { caseStudyFor, tablesFor, type PaperContent, type Question } from "./types";
import { plainWords } from "./wording";

export type Finding = { id: string; place: string; where: string; text: string; must?: boolean; number?: number; answer?: boolean };

const words = (text: string) => plainWords(text).toLowerCase().replace(/[^\p{L}\d]+/gu, " ").trim();
const list = (items: string[]) => (items.length < 2 ? items.join("") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);
const SHOWS = /\b(?:the|this|that|using|use)\s+(?:above\s+|following\s+)?(table|graph|chart|diagram|circuit|map|photograph|picture)\b(?!\s+(?:you|by hand)\b)/i;
const NAMED = /\b(Source|Extract|Item|Figure|Fig\.|Table|Appendix) ([A-Z]|\d{1,2})\b(?!\.\d)/g;
const MAKES = /\b(?:draw|sketch|plot|construct|complete|label|add|produce|create|design)\b/i;

function pictured(question: Question, content: PaperContent) {
  const source = content.caseStudies[caseStudyFor(content, question)];
  const has = (item: { tables?: Question["tables"]; figures?: Question["figures"] } | undefined) => Boolean(item && (figuresOf(item).length || item.tables?.length));
  return has(question) || question.listings?.length || has(source) || Boolean(source && tablesFor(source).length) || question.parts.some((part) => part.space) || content.caseStudies.some((item) => has(item) || tablesFor(item).length);
}

export function lastCheck(content: PaperContent): Finding[] {
  const found: Finding[] = [];
  const seen = new Map<string, string>();
  const shown = JSON.stringify([content.caseStudies, content.instructions, content.questions.map((question) => [question.tables, question.figures, question.listings, question.stem, question.parts.map((part) => part.space)])]).toLowerCase();
  for (const question of content.questions) {
    const { number, parts, markScheme, check } = question;
    const place = `question-${number}`;
    const add = (id: string, where: string, text: string, more: Partial<Finding> = {}) => found.push({ id: `${place}:${id}`, place, number, where, text, ...more });
    const name = (label: string) => `Question ${number}${parts.length > 1 ? label : ""}`;
    for (const part of draftFor(question).parts) {
      const where = name(part.label);
      const text = plainWords(part.text).trim();
      if (!text) add(`blank${part.label}`, where, "This part has no question in it.", { must: true });
      const scheme = markScheme.find((point) => point.label === part.label);
      if (!scheme || (!scheme.guidance.some((line) => line.trim()) && !scheme.levels?.length)) add(`scheme${part.label}`, where, "There’s no mark scheme for this part.", { must: true });
      else {
        const problem = markProblem(part);
        if (problem) add(`marks${part.label}`, where, problem, { must: true });
      }
      const key = words(part.text);
      const before = key.length > 24 ? seen.get(key) : undefined;
      if (before) add(`twice${part.label}`, where, `This is the same as ${before.toLowerCase()}.`);
      else if (key) seen.set(key, where);
      if (!part.space && text) {
        const lines = writtenLines(part);
        if (part.marks >= 4 && lines > 0 && lines < Math.min(60, part.marks * 0.75)) add(`room${part.label}`, where, `There ${lines === 1 ? "is 1 line" : `are ${lines} lines`} for ${part.marks} marks. Pupils may need more room.`);
      }
    }
    const said = [question.stem ?? "", ...parts.map((part) => part.text)].map(plainWords);
    const shows = said.map((text) => (MAKES.test(text) ? null : SHOWS.exec(text))).find(Boolean);
    const noun = shows?.[1].toLowerCase();
    const met = noun && [...said, ...content.caseStudies.flatMap((source) => [source.title, ...source.body])].some((text) => new RegExp(`\\b(?:an?|one|photo) ${noun}|\\[[^\\]]*${noun}`, "i").test(text));
    if (shows && !met && !pictured(question, content)) add("missing", `Question ${number}`, `This mentions a ${noun}, but there isn’t one on the paper.`);
    const lost = [...new Set(parts.flatMap((part) => [...plainWords(part.text).matchAll(NAMED)].map((match) => match[0])))].filter((item) => !new RegExp(`\\b${item.toLowerCase().replace(".", "\\.?")}\\b`).test(shown));
    if (lost.length) add("lost", `Question ${number}`, `This mentions ${list(lost)}, but ${lost.length === 1 ? "it isn’t" : "they aren’t"} on the paper.`);
    if (check?.state === "doubt") add("doubt", `Question ${number}`, "Our second check got a different answer. Read the mark scheme before you use this one.", { answer: true });
    if (check?.state === "unchecked") add("unchecked", `Question ${number}`, "Our second check couldn’t finish on this one. Give the mark scheme a quick read.", { answer: true });
    for (const figure of figuresOf(question)) {
      const [fault] = figureFaults(figure).stop;
      if (fault) add(`figure-${found.length}`, `Question ${number}`, `A graph or diagram can’t be printed yet. ${fault}`, { must: true });
    }
  }
  content.caseStudies.forEach((source, i) => {
    const place = `source-${i}`;
    const add = (id: string, text: string, must = false) => found.push({ id: `${place}:${id}`, place, where: source.title.trim() || `Source ${i + 1}`, text, must });
    if (!source.body.some((line) => plainWords(line).trim()) && !tablesFor(source).length && !figuresOf(source).length) add("empty", "This source is empty.", true);
    const named = /^\s*(?:source|text|extract|item|figure)\s+\w+/i.exec(source.title)?.[0].trim().toLowerCase();
    const asked = content.questions.some((question) => caseStudyFor(content, question) === i || (named && [question.stem ?? "", ...question.parts.map((part) => part.text)].some((text) => plainWords(text).toLowerCase().includes(named))));
    if (!asked) add("unused", "No question uses this source.");
    for (const figure of figuresOf(source)) {
      const [fault] = figureFaults(figure).stop;
      if (fault) add("figure", `A graph or diagram can’t be printed yet. ${fault}`, true);
    }
  });
  const front = (id: string, text: string) => found.push({ id: `front:${id}`, place: "paper-front", where: "Instructions", text });
  const said = content.instructions.join(" ");
  const counts = [...said.matchAll(/\b(\d+)\s+marks\b/gi)].map((match) => Number(match[1])).filter((marks) => marks >= 5);
  if (counts.length && /\btotal\b/i.test(said) && !counts.includes(content.totalMarks)) front("total", `The instructions say ${list([...new Set(counts)].map(String))} marks, but the paper adds up to ${content.totalMarks}.`);
  const all = /\ball (one|two|three|four|five|six|seven|eight|nine|ten|\d+) questions\b/i.exec(said);
  const NAMES = ["", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
  const number = all ? Number(all[1]) || NAMES.indexOf(all[1].toLowerCase()) : 0;
  if (number && number !== content.questions.length) front("count", `The instructions say “${all![0]}”, but there ${content.questions.length === 1 ? "is 1" : `are ${content.questions.length}`}.`);
  return found.sort((a, b) => Number(Boolean(b.must)) - Number(Boolean(a.must)));
}
