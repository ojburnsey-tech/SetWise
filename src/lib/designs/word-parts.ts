import { AlignmentType, type IBorderOptions } from "docx";
import type { MarkPoint, Question } from "@/lib/papers/types";
import { markWord, paragraphs, passages, printQuestion, schemeEntry, splitCredit, type DesignContext, type PrintPart, type PrintQuestion } from "./kit";
import { NONE, cell, dataTables, gap, grid, lines, listings, newPage, options, picture, para, row, rule, text, type Block, type RunLook, type WordTable } from "./word-kit";
import { isSubheading } from "@/lib/papers/subheading";

export const RIGHT = { align: AlignmentType.RIGHT };

export type PartLook = {
  cols: [number, number, number];
  body: RunLook;
  bold: RunLook;
  small: RunLook;
  line: string;
  height: number;
  table: WordTable;
  code: { fill?: string; border?: IBorderOptions; size: number };
  title: RunLook;
  head: (q: { number: number; topic: string; marks: number; stem?: string; parts: { label: string; marks: number }[] }) => Block[];
  label: (label: string, q: { number: number; parts: { label: string }[] }) => Block[];
  marks: (marks: number) => Block[];
  level?: { fill?: string; rule?: IBorderOptions };
  model: { fill?: string; borders?: Parameters<typeof cell>[1]["borders"] };
  denied?: string;
  drawing?: boolean;
  stem?: (q: PrintQuestion) => Block[];
  ask?: (p: PrintPart) => Block;
  leader?: "underscore" | "hyphen";
  boxed?: IBorderOptions;
  answer?: (p: PrintPart, width: number) => Block[] | null;
  beside?: { width: number; rule: IBorderOptions };
};

const sum = (values: number[]) => values.reduce((a, b) => a + b, 0);
const whole = (children: Block[], width: number) => grid([row([cell([...children, gap(1)], { width })], { whole: true })], [width]);

function askPart(p: PrintPart, q: PrintQuestion, look: PartLook, opening: Block[]): Block[] {
  const [a, b, d] = look.cols;
  const width = a + b + d;
  const sketch = Boolean(look.drawing) && p.lines > 0 && /^\s*(draw|sketch)\b/i.test(p.ask);
  const ruled = (count: number, across = b + d - 2) => lines(count, across, look.line, look.height, look.body.font, look.leader);
  if (look.beside) return besidePart(p, q, look, look.beside, ruled, opening);
  const special = p.lines ? look.answer?.(p, b + d) : null;
  const ask = grid([row([
    cell(p.label ? look.label(p.label, q) : [], { width: a }),
    cell([look.ask ? look.ask(p) : text(p.ask, look.body, { after: 3 }), ...options(p, look.body, look.bold)], { width: b }),
    cell(look.marks(p.marks), { width: d }),
  ], { whole: true })], look.cols);
  const shut = p.lines <= 2;
  const around = look.boxed ? { left: look.boxed, right: look.boxed } : {};
  const inside = look.boxed ? { left: 9, right: 9 } : undefined;
  const held = look.boxed ? b + d - 20 : b + d - 2;
  const edge = rule(0.8, look.line);
  const answer = special
    ? [grid([row([cell([], { width: a }), cell([...special, gap(1)], { width: b + d })], { whole: true })], [a, b + d])]
    : sketch
    ? [grid([row([cell([], { width: a }), cell([], { width: b + d, borders: { top: edge, bottom: edge, left: edge, right: edge } })], { height: Math.min(p.lines * 22, 420), whole: true })], [a, b + d])]
    : [grid([row([cell([], { width: a }), cell([...ruled(Math.min(2, p.lines), held), gap(shut && look.boxed ? 9 : 1)], { width: b + d, pad: inside, borders: { ...around, ...(look.boxed ? { top: look.boxed, ...(shut ? { bottom: look.boxed } : {}) } : {}) } })], { whole: true })], [a, b + d])];
  return [
    whole([...opening, ask, gap(1), ...(p.lines ? answer : [])], width),
    gap(1),
    ...(p.lines > 2 && !sketch && !special ? [grid([row([cell([], { width: a }), cell([...ruled(p.lines - 2, held), ...(look.boxed ? [gap(9)] : [])], { width: b + d, pad: inside, borders: { ...around, ...(look.boxed ? { bottom: look.boxed } : {}) } })])], [a, b + d])] : []),
    gap(16),
  ];
}

function besidePart(p: PrintPart, q: PrintQuestion, look: PartLook, { width, rule: edge }: NonNullable<PartLook["beside"]>, ruled: (count: number, across: number) => Block[], opening: Block[]): Block[] {
  const [a, b, d] = look.cols;
  const right = b + d + a - width;
  const cols = [a, width - a, right];
  const held = Math.min(8, Math.max(p.lines, 1));
  const answer = (count: number) => cell(ruled(count, right - 14), { width: right, borders: { left: edge }, pad: { left: 13 } });
  return [
    whole([...opening, grid([row([
      cell(p.label ? look.label(p.label, q) : [], { width: a }),
      cell([look.ask ? look.ask(p) : text(p.ask, look.body, { after: 3 }), ...options(p, look.body, look.bold), ...look.marks(p.marks)], { width: width - a, pad: { right: 12 } }),
      p.lines ? answer(held) : cell([], { width: right, borders: { left: edge } }),
    ], { whole: true })], cols)], a + b + d),
    gap(1),
    ...(p.lines > held ? [grid([row([cell([], { width: a }), cell([], { width: width - a }), answer(p.lines - held)])], cols)] : []),
    gap(14),
  ];
}

export function questionBlocks(c: DesignContext, look: PartLook): Block[] {
  const width = sum(look.cols);
  return c.content.questions.map(printQuestion).flatMap((q) => {
    const heading = [...look.head(q), gap(5, true)];
    const stem = look.stem ? look.stem(q) : q.stem ? [text(q.stem, look.body, { after: 6, line: 1.25, keep: q.hasExtras })] : [];
    return [
      ...(q.newPage ? [newPage()] : []),
      ...(q.hasExtras ? [whole([...heading, ...stem], width), gap(1, true), ...dataTables(q.source, width, look.table, c.large), ...listings(q.source.listings, look.title, look.code), gap(4)] : []),
      ...q.parts.flatMap((p, i) => askPart(p, q, look, i || q.hasExtras ? [] : [...heading, ...stem])),
      gap(6),
    ];
  });
}

export function sourceBlocks(c: DesignContext, look: Pick<PartLook, "body" | "table">, title: RunLook, width: number, frame?: Parameters<typeof cell>[1]): Block[] {
  const inner = width - (frame?.pad?.left ?? 0) - (frame?.pad?.right ?? 0);
  return c.content.caseStudies.flatMap((cs) => {
    const blocks = [text(cs.title, title, { after: 5, line: 1.05, keep: true }), ...cs.body.flatMap(passages).map((p) => isSubheading(p) ? text(p, { ...look.body, bold: true }, { after: 4, line: 1.25, keep: true }) : text(p, look.body, { after: 6, line: 1.25 })), ...dataTables(cs, inner, look.table, c.large)];
    return [...(frame ? [grid([row([cell([...blocks, gap(1)], frame)])], [width])] : blocks), gap(18)];
  });
}

function schemePart(q: Question, m: MarkPoint, look: PartLook, opening: Block[]): Block[] {
  const [a, b, d] = look.cols;
  const strong = { ...look.small, bold: true };
  const top = { top: look.level?.rule ?? NONE };
  const pad = { top: 3, bottom: 3, left: look.level?.fill ? 7 : 0, right: look.level?.fill ? 7 : 0 };
  const levels = (m.levels ?? []).map((l) => row([
    cell([], { width: a }),
    cell([text(l.level, strong, { keep: true }), text(l.descriptor, look.small)], { width: b, fill: look.level?.fill, borders: top, pad }),
    cell([text(l.marks, strong, RIGHT)], { width: d, fill: look.level?.fill, borders: top, pad }),
  ], { whole: true }));
  const points = m.guidance.map((g) => {
    const line = splitCredit(g);
    return row([cell([], { width: a }), cell([text(line.text, line.denied ? { ...strong, color: look.denied ?? strong.color } : look.small, { after: 2 })], { width: b }), cell([text(`${line.marks ?? ""}`, strong, RIGHT)], { width: d })], { whole: true });
  });
  const ask = grid([row([cell(q.parts.length > 1 ? look.label(m.label, q) : [], { width: a }), cell([text(schemeEntry(q, m).text, strong, { after: 4, keep: true })], { width: b }), cell(look.marks(m.marks), { width: d })], { whole: true })], look.cols);
  return [
    ...(opening.length ? [whole([...opening, ask], a + b + d)] : [ask]),
    gap(1, true),
    ...(levels.length || points.length ? [grid([...levels, ...points], look.cols)] : []),
    gap(8),
    ...listings(m.listings, look.title, look.code),
  ];
}

export function schemeBlocks(c: DesignContext, look: PartLook): Block[] {
  const [a, b, d] = look.cols;
  return c.content.questions.flatMap((q) => [
    ...q.markScheme.flatMap((m, i) => schemePart(q, m, look, i ? [] : [...look.head({ number: q.number, topic: q.topic, marks: sum(q.parts.map((p) => p.marks)), parts: q.parts }), gap(5, true)])),
    ...(q.modelAnswer ? [
      grid([row([
        cell([], { width: a }),
        cell([text("Model answer", { ...look.small, bold: true }, { after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, look.small, { after: 5, line: 1.25 }))], { width: b + d, fill: look.model.fill, borders: look.model.borders, pad: { top: 7, bottom: 4, left: 10, right: 10 } }),
      ])], [a, b + d]),
      gap(8),
    ] : []),
    gap(10),
  ]);
}

export const spoken = (c: DesignContext, joiner: string) => `${c.content.totalMarks} ${markWord(c.content.totalMarks)}${joiner}${c.content.minutes} minutes`;

export function crestLine(c: DesignContext, size: number, look: Parameters<typeof para>[1] = {}): Block[] {
  const found = picture(c.crest, size);
  return found ? [para([found], look)] : [];
}
