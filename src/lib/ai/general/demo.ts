import { definition, unitDefinition } from "@/lib/curriculum/catalogue";
import { KIND_LABEL, type PaperRequest } from "@/lib/papers/types";
import { partDetails, type GeneratedQuestion, type Plan } from "../schemas";
import type { Original } from "../quality";
import { bandsFor, maxTariff, needsCheck, usesBands } from "./marking";

const PROSE = ["Explain", "Describe", "Discuss", "Write", "Analyse", "Evaluate", "Scríobh"];
const SAMPLE_WORKING = "Sample working: 60 + 7 = 67";

function split(marks: number, max: number) {
  const sizes = [2, 4, 6, 3, 8, 5].filter((n) => n <= max);
  const parts: number[] = [];
  let left = marks;
  for (let i = 0; left > 0; i++) {
    const size = parts.length >= 40 ? Math.min(left, max) : Math.min(left, sizes[i % sizes.length]);
    parts.push(size);
    left -= size;
  }
  const questions: number[][] = [];
  const perQuestion = Math.max(3, Math.ceil(parts.length / 12));
  for (let i = 0; i < parts.length; i += perQuestion) questions.push(parts.slice(i, i + perQuestion));
  return questions;
}

export function generalDemoPlan(req: PaperRequest, original?: Original): Plan {
  const subject = definition(req.subject);
  const unit = unitDefinition(req.subject, req.unit);
  if (!subject || !unit) throw new Error(`No exam profile for ${req.subject} ${req.unit}`);
  const mock = req.kind === "mock" && unit.mock && req.marks === unit.marks;
  const asked = mock ? undefined : req.outline;
  const layout = mock ? unit.blueprint : asked ? asked.map((q) => q.map((part) => part.marks)) : split(req.marks, req.kind === "quiz" ? 4 : maxTariff(subject, unit.code));
  const prose = PROSE.filter((word) => subject.commands.includes(word));
  const words = prose.length ? prose : subject.commands.filter((word) => !needsCheck(word));
  const sources = mock ? unit.sources[0] : asked && req.sources !== undefined ? req.sources : Math.min(unit.sources[0], 1);
  const replace = original?.options.newBusiness && !original.content.caseStudies.some((c) => c.title.includes("second sample"));
  const kept = original && !original.options.newBusiness && original.content.caseStudies.some((c) => c.title.includes("second sample"));
  const label = replace || kept ? "second sample source" : "sample source";
  let n = 0;
  return {
    title: `${req.topics.slice(0, 2).join(" and ")} ${KIND_LABEL[req.kind].toLowerCase()}`,
    instructions: ["Answer all questions.", "Write your answers in the spaces provided.", "The marks for each part are shown in brackets."],
    caseStudies: Array.from({ length: sources }, (_, i) => ({
      title: `Source ${"ABCDEFGH"[i]}: ${label}`,
      body: ["This is sample text shown because the paper writer is running in demo mode. A live paper prints an original source here, written for this paper."],
      tables: [],
    })),
    outline: layout.map((parts, i) => ({
      number: i + 1,
      caseStudyIndex: Math.min(i, sources - 1),
      parts: parts.map((marks, j) => {
        const topic = asked?.[i][j].topic ?? req.topics[n % req.topics.length];
        const commandWord = asked?.[i][j].command ?? words[n % words.length];
        n++;
        return { label: `(${"abcdefghijklmn"[j]})`, marks, topic, commandWord, focus: `${commandWord} an idea from ${topic}, aspect ${n}` };
      }),
    })),
  };
}

export function generalDemoQuestion(req: PaperRequest, plan: Plan, index: number, avoid: string[] = []): GeneratedQuestion {
  const subject = definition(req.subject);
  if (!subject) throw new Error(`No exam profile for ${req.subject}`);
  const q = plan.outline[index];
  const parts = q.parts.map((p) => {
    const details = partDetails(q, p);
    const wording = (n: number) => `${details.commandWord}: sample question ${q.number}${p.label} on ${details.topic}${n > 1 ? `, version ${n}` : ""}.`;
    let version = 1;
    while (avoid.includes(wording(version))) version++;
    return { ...details, text: wording(version) };
  });
  return {
    stem: null,
    tables: [],
    listings: [],
    parts: parts.map((p) => ({ label: p.label, text: p.text, marks: p.marks, answerLines: Math.min(60, Math.max(1, p.marks * 2)) })),
    markScheme: parts.map((p) => {
      const levelled = usesBands(subject, p.marks, p.commandWord);
      const worked = needsCheck(p.commandWord) ? [SAMPLE_WORKING] : [];
      const bands = levelled ? bandsFor(subject, p.marks) : [];
      return {
        label: p.label,
        marks: p.marks,
        guidance: levelled ? [`Credit accurate, relevant points on ${p.topic}.`, ...worked] : [...Array.from({ length: p.marks }, (_, i) => `Creditworthy point ${i + 1} on ${p.topic} [1]`), ...worked],
        levels: levelled ? bands.map((b, i) => ({ ...b, descriptor: ["Thorough and well supported.", "Good with some support.", "Sound but limited.", "Basic with little support."][i] ?? `Limited response at step ${i + 1}.` })) : null,
        listings: [],
        checks: worked.length ? [{ kind: "value", left: "60+7", right: "67", variable: null }] : [],
      };
    }),
    modelAnswer: req.includeModelAnswers ? parts.map((p) => `${p.label} Sample answer on ${p.topic}.${needsCheck(p.commandWord) ? ` ${SAMPLE_WORKING}` : ""}`).join("\n") : null,
  };
}
