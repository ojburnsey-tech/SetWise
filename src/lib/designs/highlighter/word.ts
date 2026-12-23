import { TextRun } from "docx";
import { markWord, plainLabel, type DesignContext } from "../kit";
import { cell, fieldRow, footer, gap, grid, hex, para, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";
import { PENS, command, guide, type Pen } from "./ink";

const F = "Atkinson Hyperlegible";
const INK = "#111111";
const GREY = "#555555";
const LINE = "#9A9A9A";
const WIDTH = 483;

const marked = (word: string, look: RunLook, pen: Pen) => new TextRun({ text: `\u00a0${word}\u00a0`, font: look.font, size: Math.round(look.size * 2), bold: true, color: hex(INK), shading: { fill: hex(PENS[pen]) } });

function looks(k: number): PartLook {
  const body: RunLook = { font: F, size: 11.4 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const edge = rule(0.9, INK);
  return {
    cols: [26, WIDTH - 26 - 60 * k, 60 * k],
    body,
    bold,
    small: { ...body, size: 10.6 * k },
    title: { ...bold, size: 11 * k },
    line: LINE,
    height: 25 * k,
    table: { caption: { ...bold, size: 11 * k }, head: { ...bold, size: 10 * k }, cell: { ...body, size: 10.6 * k }, outer: edge, headRule: edge, rowRule: edge, columnRule: edge },
    code: { border: edge, size: 8.4 * k },
    head: (q) => [grid([row([
      cell([text(`${q.number}`, { ...bold, size: 17 * k }, { line: 1, keep: true })], { width: 30, borders: { bottom: rule(1.4, INK) }, pad: { bottom: 4 } }),
      cell([text(q.topic, { ...bold, size: 17 * k }, { line: 1, keep: true })], { width: WIDTH - 30 - 70 * k, borders: { bottom: rule(1.4, INK) }, pad: { bottom: 4 } }),
      cell([text(`${q.marks} ${markWord(q.marks)}`, { ...body, size: 10.6 * k }, { ...RIGHT, before: 3, keep: true })], { width: 70 * k, borders: { bottom: rule(1.4, INK) } }),
    ], { whole: true })], [30, WIDTH - 30 - 70 * k, 70 * k]), gap(3, true)],
    label: (label) => [text(plainLabel(label), bold)],
    ask: (p) => {
      const found = command(p.ask, p.marks, p.command);
      return found ? para([...runs(found.before, body), marked(found.word, body, found.pen), ...runs(found.after, body)], { after: 3 }) : text(p.ask, body, { after: 3 });
    },
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...body, size: 10.6 * k }, RIGHT)],
    level: { rule: rule(0.9, LINE) },
    model: { borders: { top: edge, bottom: edge, left: edge, right: edge } },
  };
}

function opening(c: DesignContext, scheme: boolean): Block[] {
  const { title, unitLabel, instructions } = c.content;
  const body: RunLook = { font: F, size: 11.4, color: INK };
  const size = title.length > 52 ? 24 : title.length > 26 ? 31 : 39;
  const top = { top: rule(0.9, LINE) };
  const pad = { top: 4, bottom: 4 };
  const run: RunLook = { ...body, size: 11 * c.k };
  const words = scheme ? [] : guide(c.content);
  return [
    ...crestLine(c, 46, { after: 4 }),
    ...(c.school ? [text(c.school, body, { after: 12 })] : []),
    text(scheme ? `${c.subject} mark scheme` : c.subject, { ...body, size: 12 }, { after: 6 }),
    para([new TextRun({ text: title, font: F, size: size * 2, bold: true, color: hex(INK), shading: { fill: hex(PENS.yellow) } })], { line: 1.05, after: 7 }),
    text(unitLabel, body),
    text(spoken(c, ", "), { ...body, bold: true }, { after: scheme ? 18 : 8 }),
    ...(scheme ? [] : [
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 10 }, INK),
      gap(10),
      ...instructions.map((t) => text(t, { ...body, size: 11.4 * c.k }, { after: 2 })),
      ...(words.length ? [text("What the highlighted words ask for", { ...body, bold: true, size: 12 * c.k }, { before: 14, after: 5, keep: true }),
      grid(words.map((r) => row([
        cell([para(r.words.flatMap((w, i) => [...(i ? runs("  ", run) : []), marked(w, run, r.pen)]))], { width: 180, borders: top, pad }),
        cell([text(r.hint, run)], { width: WIDTH - 180, borders: top, pad }),
      ], { whole: true })), [180, WIDTH - 180])] : []),
      gap(24),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 1040, bottom: 1180, left: 1120, right: 1120, footer: 560 } } };
const foot = (label: string) => footer(label, { font: F, size: 9.4, color: GREY }, WIDTH, false);

export const highlighterWord: WordDesign = {
  fonts: [{ name: F, regular: "AtkinsonHyperlegible-Regular", bold: "AtkinsonHyperlegible-Bold" }],
  body: { font: F, size: 11.4 },
  paper: (c) => {
    const look = looks(c.k);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, false), ...sourceBlocks(c, look, { ...look.bold, size: 17 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...look.bold, size: 9.4 })] }];
  },
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, true), ...schemeBlocks(c, looks(c.k))] }],
};
