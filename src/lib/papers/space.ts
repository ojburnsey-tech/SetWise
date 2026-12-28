import type { Art } from "@/lib/designs/art";
import { splitOptions } from "./wording";
import type { QuestionPart } from "./types";

export type AnswerSpace =
  | { kind: "box" }
  | { kind: "squares" }
  | { kind: "axes"; x: string; y: string; cross: boolean }
  | { kind: "table"; columns: string[]; rows: number };

const LINE = 22;
const SQUARE = 14.17;
const ACROSS = 28;
const LEAST = 4;
const MOST = 20;
export const TABLE_ROW = 26;

export const spaceLines = (lines: number) => Math.max(LEAST, Math.min(MOST, lines));

export const spaceHeight = (space: AnswerSpace, lines: number) =>
  space.kind === "table" ? TABLE_ROW * (space.rows + (space.columns.some((name) => name.trim()) ? 1 : 0)) : spaceLines(lines) * LINE;

export function printedSpace(part: Pick<QuestionPart, "text" | "space">) {
  return part.space && !splitOptions(part.text).options.length ? part.space : undefined;
}

const REASONED = /\b(explain|justify|give (?:a|one|two|your) reasons?|show (?:your )?working)\b/i;

export function writtenLines(part: Pick<QuestionPart, "text" | "marks" | "answerLines">) {
  const { ask, options } = splitOptions(part.text);
  return options.length && !(part.marks > 1 && REASONED.test(ask)) ? 0 : Math.max(0, part.answerLines);
}

export type AnswerRoom = "lines" | "working" | "proof";

const SUMS = /\b(calculate|work out|find|solve|evaluate|simplify|factorise|expand|differentiate|integrate|estimate|convert|express|determine|how (?:many|much|long|far))\b/i;

export function answerRoom(subject: string, ask: string): AnswerRoom {
  if (!/math|statistic/i.test(subject)) return "lines";
  if (/^\s*(draw|sketch)\b/i.test(ask)) return "proof";
  if (/\b(show that|prove|verify)\b(?![\s\S]*\b(?:then|hence)\b)/i.test(ask)) return "proof";
  return SUMS.test(ask) && !/^\s*(draw|sketch|plot|complete|explain|describe|compare|comment)\b/i.test(ask) ? "working" : "lines";
}

const OPEN = "\uE010";
const CLOSE = "\uE011";
const TOKEN = /\uE010([^\uE011]*)\uE011/;

export type Placed = { space: AnswerSpace; lines: number };

export const spaceToken = (space: AnswerSpace, lines: number) => OPEN + encodeURIComponent(JSON.stringify({ space, lines })).replace(/'/g, "%27") + CLOSE;

export function takeSpace(text: string): { text: string; key?: string; placed?: Placed } {
  const found = TOKEN.exec(text);
  if (!found) return { text };
  const rest = text.replace(TOKEN, "");
  try {
    return { text: rest, key: found[1], placed: JSON.parse(decodeURIComponent(found[1])) as Placed };
  } catch {
    return { text: rest };
  }
}

export const askedText = (part: QuestionPart) => {
  const space = printedSpace(part);
  const text = part.text.replace(/[\uE010\uE011]/g, "");
  return space ? text + spaceToken(space, part.answerLines) : text;
};

const FAINT = "#C3CCD8";
const DARK = "#2A2F38";

export function spaceArt(space: Extract<AnswerSpace, { kind: "squares" | "axes" }>, lines: number): Art {
  const width = ACROSS * SQUARE;
  const rows = Math.floor((spaceLines(lines) * LINE) / SQUARE);
  const height = rows * SQUARE;
  const labelled = space.kind === "axes";
  const top = labelled ? 16 : 0.5;
  const foot = labelled ? 16 : 0.5;
  const n = (value: number) => Math.round(value * 100) / 100;
  const grid = [
    ...Array.from({ length: rows + 1 }, (_, i) => `M0.5 ${n(top + i * SQUARE)}H${n(width + 0.5)}`),
    ...Array.from({ length: ACROSS + 1 }, (_, i) => `M${n(0.5 + i * SQUARE)} ${n(top)}V${n(top + height)}`),
  ].join("");
  const art: Art = { width: n(width + 1), height: n(top + height + foot), shapes: [{ d: grid, stroke: FAINT, width: 0.6 }], letters: [] };
  if (space.kind !== "axes") return art;
  const x = n(0.5 + (space.cross ? ACROSS / 2 : 2) * SQUARE);
  const y = n(top + (space.cross ? Math.round(rows / 2) : rows - 1) * SQUARE);
  art.shapes.push(
    { d: `M0.5 ${y}H${n(width - 1)}M${x} ${n(top + height)}V${n(top + 2)}`, stroke: DARK, width: 1.3 },
    { d: `M${n(width + 0.5)} ${y}l-7 -3.2v6.4zM${x} ${n(top)}l-3.2 7h6.4z`, fill: DARK },
  );
  art.letters = [
    { text: space.x, x: n(width), y: space.cross ? n(y + 12) : n(top + height + 12), size: 10, anchor: "end", fill: DARK },
    { text: space.y, x: space.cross ? x : 0.5, y: 11, size: 10, anchor: space.cross ? "middle" : "start", fill: DARK },
  ].filter((letter) => letter.text.trim()) as Art["letters"];
  return art;
}

export function spaceInWords(space: AnswerSpace) {
  switch (space.kind) {
    case "box": return "Empty box for the answer";
    case "squares": return "Squared grid for the answer";
    case "axes": return `Blank axes for the answer${space.x || space.y ? `, ${[space.x, space.y].filter(Boolean).join(" against ")}` : ""}`;
    case "table": return `Table to fill in, ${space.rows} ${space.rows === 1 ? "row" : "rows"} and ${space.columns.length} columns`;
  }
}
