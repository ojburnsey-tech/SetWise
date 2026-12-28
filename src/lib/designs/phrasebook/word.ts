import { PageOrientation } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type DesignContext, type PrintPart } from "../kit";
import { newPage, cell, dataTables, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "Rubik";
const INK = "#2A1A14";
const ORANGE = "#C73E14";
const PEACH = "#FDE8DD";
const LINE = "#C9A190";
const WIDTH = 782;
const COLS = [352, 24, 406];

function looks(k: number) {
  const body: RunLook = { font: F, size: 10.8 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const hot: RunLook = { ...bold, color: ORANGE };
  const table = { caption: bold, head: { ...hot, size: 9.4 * k }, cell: { ...body, size: 9.8 * k }, outer: rule(1.4, ORANGE), topRule: rule(1.4, ORANGE), headRule: rule(0.7, LINE), rowRule: rule(0.7, LINE) };
  return { body, bold, hot, table };
}

const point = (colour: string) => cell([text("▶", { font: "Segoe UI Symbol", size: 15, color: colour }, { line: 1 })], { width: COLS[1], pad: { top: 7 } });

function opening(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold, hot } = looks(1);
  const white = "#FFFFFF";
  const title = c.content.title;
  const crest = picture(c.crest, 40);
  const edge = rule(1.6, ORANGE);
  const cols = scheme ? [WIDTH - 236, COLS[1], 212] : COLS;
  const w = cols[2] - 38;
  const total = `${c.content.totalMarks} ${markWord(c.content.totalMarks)}, ${c.content.minutes} minutes`;
  return [
    grid([row([
      cell([text(scheme ? `${c.subject} mark scheme` : c.subject, { ...body, size: 11, color: white }), text(title, { ...bold, size: title.length > 46 ? 19 : title.length > 24 ? 25 : 31, color: white }, { line: 1, before: 3, after: 5 }), text(c.content.unitLabel, { ...body, size: 10, color: white })], { width: cols[0], fill: ORANGE, pad: { top: 15, bottom: 15, left: 18, right: 18 }, middle: true }),
      cell([], { width: cols[1] }),
      cell([
        ...(crest && !scheme ? [para([crest], { after: 2 })] : []),
        ...(scheme ? [] : [grid(["Name", "Class", "Date"].map((name) => row([cell([text(name, { ...bold, size: 10 })], { width: 48, pad: { top: 7 } }), cell([], { width: w - 48, borders: { bottom: rule(1, INK) } })], { height: 24 })), [48, w - 48]), gap(8)]),
        text(total, { ...hot, size: 12.4 }),
        ...(c.school && !scheme ? [text(c.school, { ...body, size: 9.6 })] : []),
      ], { width: cols[2], pad: { top: 10, bottom: 10, left: 18, right: 18 }, middle: true, borders: { top: edge, bottom: edge, left: edge, right: edge } }),
    ], { whole: true })], cols),
    gap(12),
  ];
}

const beside = (p: PrintPart, k: number) => p.lines * k <= 13 && p.ask.length * k < 420;

function bubble(p: PrintPart, number: number, k: number): Block[] {
  const { body, hot } = looks(k);
  return [para([...runs(`${number}${plainLabel(p.label)}   `, { ...hot, size: 13 * k }), ...runs(p.ask, body)]), ...options(p, body, hot, 10), text(`${p.marks} ${markWord(p.marks)}`, { ...hot, size: 9.6 * k }, { before: 3 })];
}

function part(p: PrintPart, number: number, k: number): Block[] {
  const pad = { top: 8, bottom: 9, left: 13, right: 13 };
  if (beside(p, k)) return [grid([row([cell(bubble(p, number, k), { width: COLS[0], fill: PEACH, pad }), point(PEACH), cell(lines(p.lines, COLS[2] - 2, LINE, 24 * k, F), { width: COLS[2] })], { whole: true })], COLS), gap(14)];
  return [
    grid([row([cell(bubble(p, number, k), { width: WIDTH, fill: PEACH, pad })], { whole: true }), row([cell(lines(2, WIDTH - 2, LINE, 24 * k, F), { width: WIDTH })], { whole: true })], [WIDTH]),
    ...lines(p.lines - 2, WIDTH - 2, LINE, 24 * k, F),
    gap(14),
  ];
}

function paper(c: DesignContext): Block[] {
  const { body, bold, hot, table } = looks(c.k);
  const main = WIDTH - 236;
  const dash = rule(1.4, ORANGE, "dashed");
  return [
    ...opening(c, false),
    ...c.content.instructions.map((t) => text(t, body, { after: 2 })),
    gap(12),
    ...c.content.caseStudies.flatMap((cs) => {
      const text1 = cs.body.flatMap(passages).map((p) => text(p, { ...body, size: 11.4 * c.k }, { after: 7, line: 1.3 }));
      const notes = grid([row([cell([text("New words and notes", { ...looks(1).bold, size: 10 }), ...lines(6, 184, LINE, 25, F), gap(6)], { width: 212, pad: { top: 8, left: 13, right: 13 }, borders: { top: dash, bottom: dash, left: dash, right: dash } })], { whole: true })], [212]);
      return [text(cs.title, { ...hot, size: 16 * c.k }, { after: 6, keep: true }), grid([row([cell(text1, { width: main + 24, pad: { right: 24 } }), cell([notes, gap(1)], { width: 212 })])], [main + 24, 212]), gap(1), ...dataTables(cs, WIDTH, table, c.large), gap(10)];
    }),
    ...c.content.questions.map(printQuestion).flatMap((q) => [
      ...(q.newPage ? [newPage()] : []),
      ...(q.stem || q.hasExtras ? [para([...runs(`${q.number}   `, { ...hot, size: 18 }), ...runs(q.stem ?? "", body)], { after: 6, keep: true }), ...dataTables(q.source, WIDTH, table, c.large), ...listings(q.source.listings, bold, { fill: PEACH, size: 8.6 * c.k })] : []),
      ...q.parts.flatMap((p) => part(p, q.number, c.k)),
    ]),
    text("End of questions", { ...looks(1).body, size: 9 }),
  ];
}

function marking(c: DesignContext): Block[] {
  const { body, bold, hot } = looks(c.k);
  const small = { ...body, size: 10 * c.k };
  const widths = [290, 24, 468];
  return [
    ...opening(c, true),
    ...c.content.questions.flatMap((q) => [
      ...q.markScheme.flatMap((m) => [
        grid([row([
          cell([para([...runs(`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}   `, { ...hot, size: 13 * c.k }), ...runs(schemeEntry(q, m).text, small)]), text(`${m.marks} ${markWord(m.marks)}`, { ...hot, size: 10 * c.k }, { before: 2 })], { width: widths[0], fill: PEACH, pad: { top: 8, bottom: 8, left: 13, right: 13 } }),
          point(PEACH),
          cell([
            ...(m.levels ?? []).map((l) => para([...runs(`${l.level}  `, { ...small, bold: true }), ...runs(`${l.marks}  `, { ...hot, size: 10 * c.k }), ...runs(l.descriptor, small)], { after: 4 })),
            ...m.guidance.map((g) => {
              const line = splitCredit(g);
              return para([...runs(line.marks === undefined ? "" : `${line.marks}   `, { ...hot, size: 10 * c.k }), ...runs(line.text, line.denied ? { ...small, bold: true } : small)], { after: 2.5 });
            }),
          ], { width: widths[2], pad: { top: 7 } }),
        ], { whole: schemeEntry(q, m).held })], widths),
        gap(10),
        ...listings(m.listings, bold, { fill: PEACH, size: 8.6 * c.k }),
      ]),
      ...(q.modelAnswer ? [text(`Model answer, question ${q.number}`, { ...hot, size: 10.6 * c.k }, { after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, small, { after: 5, line: 1.3 })), gap(8)] : []),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838, orientation: PageOrientation.LANDSCAPE }, margin: { top: 560, bottom: 840, left: 600, right: 600, footer: 340 } } };
const foot = (label: string) => footer(label, { font: F, size: 8.6, color: ORANGE }, WIDTH);

export const phrasebookWord: WordDesign = {
  fonts: [{ name: F, regular: "Rubik-Regular", bold: "Rubik-Bold" }],
  body: { font: F, size: 10.8 },
  paper: (c) => [{ properties: page, footers: { default: foot(c.content.title) }, children: paper(c) }],
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: marking(c) }],
};
