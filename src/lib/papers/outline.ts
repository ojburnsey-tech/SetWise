export type AskedPart = { topic: string; command: string; marks: number; level?: "easier" | "harder" };
export type AskedOutline = AskedPart[][];
export type CommandChoice = { word: string; marks: number[] };
export type OutlineChoices = {
  outline: AskedOutline;
  commands: CommandChoice[];
  sources: { min: number; max: number };
  most: { questions: number; parts: number };
};
export type FixedOutline = { fixed: number[][] };

export const LETTERS = "abcdefghijklmn";

export const partsOf = (outline: AskedOutline) => outline.flat();
export const outlineMarks = (outline: AskedOutline) => partsOf(outline).reduce((sum, part) => sum + part.marks, 0);

export function nearest(marks: number[], wanted: number) {
  return marks.reduce((best, value) => (Math.abs(value - wanted) < Math.abs(best - wanted) ? value : best), marks[0]);
}

export function keepTopics(outline: AskedOutline, topics: string[]): AskedOutline {
  if (!topics.length) return outline;
  let next = 0;
  return outline.map((parts) => parts.map((part) => (topics.includes(part.topic) ? part : { ...part, topic: topics[next++ % topics.length] })));
}

export function outlineProblem(outline: AskedOutline, { commands, sources, most }: Omit<OutlineChoices, "outline">, topics: string[], wanted?: number) {
  if (!outline.length || outline.some((parts) => !parts.length)) return "Give every question at least one part.";
  if (outline.length > most.questions) return `A paper in this unit can have up to ${most.questions} questions.`;
  if (outline.some((parts) => parts.length > most.parts)) return `A question can have up to ${most.parts} parts.`;
  for (const [i, parts] of outline.entries()) {
    for (const [j, part] of parts.entries()) {
      const where = `Question ${i + 1}${parts.length > 1 ? ` (${LETTERS[j]})` : ""}`;
      if (!topics.includes(part.topic)) return `${where} needs one of your topics.`;
      const command = commands.find((choice) => choice.word === part.command);
      if (!command) return `${where} needs a command word from the list.`;
      if (!command.marks.includes(part.marks)) return `${where} can't be ${part.command} for ${part.marks} ${part.marks === 1 ? "mark" : "marks"}.`;
    }
  }
  if (wanted !== undefined && (wanted < sources.min || wanted > sources.max)) return "Choose a different number of sources.";
  if (wanted && wanted > outline.length) return "Each source needs a question of its own.";
}

export function examPace(marks: number, unit?: { examMarks: number; examMinutes: number }) {
  if (!unit?.examMarks || !unit.examMinutes || !marks) return undefined;
  return Math.max(5, Math.round((marks * unit.examMinutes) / unit.examMarks / 5) * 5);
}

export function followsOutline(outline: AskedOutline, questions: { parts: Pick<AskedPart, "topic" | "command" | "marks">[] }[]) {
  const shape = (parts: Pick<AskedPart, "topic" | "command" | "marks">[]) => JSON.stringify(parts.map((part) => [part.topic, part.command.toLowerCase(), part.marks]));
  return outline.length === questions.length && outline.every((parts, i) => shape(parts) === shape(questions[i].parts));
}

export function levelFor(outline: AskedOutline | undefined, number: number, index: number, part: Pick<AskedPart, "topic" | "command" | "marks">) {
  const asked = outline?.[number - 1]?.[index];
  return asked && asked.topic === part.topic && asked.marks === part.marks && asked.command.toLowerCase() === part.command.toLowerCase() ? asked.level : undefined;
}
