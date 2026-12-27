import { definition, unitDefinition } from "@/lib/curriculum/catalogue";
import type { SubjectDefinition, UnitDefinition } from "@/lib/curriculum/define";
import { LETTERS, nearest, type AskedOutline, type CommandChoice, type FixedOutline, type OutlineChoices } from "@/lib/papers/outline";
import type { PaperRequest } from "@/lib/papers/types";
import { demoPlan } from "./demo";
import { maxTariff, needsCheck } from "./general/marking";
import { getUnitProfile } from "./profiles";
import { validTariff } from "./quality";
import { samplesFor } from "./samples";
import { testedPlan } from "./samples/pick";
import { partDetails, type Plan } from "./schemas";

const BUSINESS_COMMANDS = ["Identify", "State", "Explain", "Calculate", "Analyse", "Evaluate"];
const SHORT = /^(state|give|name|list|identify|define|match|label|tick|choose|select|complete|underline)$/i;
const SHORT_MARKS = 6;
const QUIZ_MARKS = 4;
const QUIZ_SIZES = [1, 1, 2, 2, 4];
const USUAL_SIZES = [2, 4, 6, 8];

type Choices = Omit<OutlineChoices, "outline">;

const upTo = (most: number) => Array.from({ length: most }, (_, i) => i + 1);

function required(req: PaperRequest): { subject: SubjectDefinition; unit: UnitDefinition } | undefined {
  const subject = definition(req.subject);
  const unit = unitDefinition(req.subject, req.unit);
  return subject && unit ? { subject, unit } : undefined;
}

function mostMarks(req: PaperRequest, subject: SubjectDefinition) {
  return req.kind === "quiz" ? QUIZ_MARKS : maxTariff(subject, req.unit);
}

export function outlineChoices(req: PaperRequest): Choices {
  const general = required(req);
  const quiz = req.kind === "quiz";
  if (!general) {
    const largest = Math.max(...getUnitProfile(req).tariffs.map((tariff) => tariff.marks));
    const commands = BUSINESS_COMMANDS.map((word) => ({ word, marks: upTo(largest).filter((marks) => validTariff(req, word, marks)) }));
    return { commands: commands.filter((choice) => choice.marks.length), sources: { min: 1, max: quiz ? 1 : 2 }, most: { questions: 6, parts: 8 } };
  }
  const { subject, unit } = general;
  const most = mostMarks(req, subject);
  const commands: CommandChoice[] = subject.commands.map((word) => ({ word, marks: upTo(SHORT.test(word) ? Math.min(SHORT_MARKS, most) : most) }));
  return { commands, sources: { min: 0, max: Math.min(unit.sources[1], quiz ? 1 : unit.sources[1]) }, most: { questions: 16, parts: LETTERS.length } };
}

function fill(total: number, sizes: number[], most: number) {
  const parts: number[] = [];
  let left = total;
  for (let i = 0; left > 0; i++) {
    const fits = sizes.filter((size) => size <= left);
    const size = fits.length ? (sizes[i % sizes.length] <= left ? sizes[i % sizes.length] : fits.at(-1)!) : Math.min(left, most);
    parts.push(size);
    left -= size;
  }
  return parts.sort((a, b) => a - b);
}

function commandFor(req: PaperRequest, subject: SubjectDefinition, choices: CommandChoice[], marks: number, turn: number) {
  const allowed = choices.filter((choice) => choice.marks.includes(marks)).map((choice) => choice.word);
  const seen = samplesFor(req.subject, req.unit).flatMap((sample) => sample.plan.outline).flatMap((q) => q.parts.map((p) => ({ marks: p.marks, word: partDetails(q, p).commandWord })));
  const real = [...new Set(seen.filter((part) => part.marks === marks && allowed.includes(part.word)).map((part) => part.word))];
  if (real.length) return real[turn % real.length];
  const usual = subject.style === "maths" ? ["Calculate", "Solve", "Work out", "Find"]
    : marks <= 2 ? ["State", "Identify", "Give", "Name", "Describe"]
    : marks <= 5 ? ["Explain", "Describe", "Write"]
    : ["Analyse", "Discuss", "Evaluate", "Explain", "Write"];
  return usual.find((word) => allowed.includes(word)) ?? allowed.find((word) => !needsCheck(word)) ?? allowed[0];
}

const askedOutline = (plan: Plan): AskedOutline => plan.outline.map((q) => q.parts.map((p) => {
  const { topic, commandWord } = partDetails(q, p);
  return { topic, command: commandWord, marks: p.marks };
}));

export function suggestOutline(request: PaperRequest): AskedOutline {
  const req = { ...request, outline: undefined, sources: undefined };
  const tested = testedPlan(req, true);
  if (tested) return askedOutline(tested);
  const general = required(req);
  if (!general) return askedOutline(demoPlan(req));
  const { subject, unit } = general;
  const { commands, most } = outlineChoices(req);
  const largest = mostMarks(req, subject);
  const real = [...new Set(unit.blueprint.flat())].filter((size) => size <= largest).sort((a, b) => a - b);
  const sizes = req.kind === "quiz" ? QUIZ_SIZES : real.length ? real : USUAL_SIZES.filter((size) => size <= largest);
  const parts = fill(req.marks, sizes, largest);
  const count = Math.min(most.questions, Math.ceil(parts.length / (parts.length > most.questions * 3 ? 5 : 3)));
  const turns = new Map<number, number>();
  const picked = parts.map((marks) => {
    const turn = turns.get(marks) ?? 0;
    turns.set(marks, turn + 1);
    return { marks, command: commandFor(req, subject, commands, marks, turn) };
  });
  return Array.from({ length: count }, (_, i) => picked.flatMap((part, n) => (n % count === i ? [{ ...part, topic: req.topics[n % req.topics.length] }] : [])));
}

const STEPS = [{ level: "easier", marks: 2 }, { level: undefined, marks: 4 }, { level: "harder", marks: 6 }] as const;
const STEP_TOPICS = 4;

export function steppedOutline(req: PaperRequest): AskedOutline {
  const { commands } = outlineChoices(req);
  const subject = definition(req.subject);
  const topics = req.topics.length > 1 ? req.topics.slice(0, STEP_TOPICS) : [req.topics[0], req.topics[0]];
  const possible = [...new Set(commands.flatMap((choice) => choice.marks))];
  return STEPS.map(({ level, marks: wanted }, step) => topics.map((topic, turn) => {
    const marks = nearest(possible, wanted);
    const command = subject ? commandFor(req, subject, commands, marks, turn) : ["State", "Explain", "Analyse"].slice(0, step + 1).reverse().find((word) => commands.some((choice) => choice.word === word && choice.marks.includes(marks))) ?? "Explain";
    return { topic, command, marks, ...(level ? { level } : {}) };
  }));
}

export function fixedOutline(req: PaperRequest): FixedOutline {
  const general = required(req);
  return { fixed: general ? general.unit.blueprint : getUnitProfile(req).blueprint.map((q) => q.parts) };
}
