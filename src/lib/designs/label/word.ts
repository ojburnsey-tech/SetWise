import { AlignmentType } from "docx";
import { printTables } from "@/lib/papers/types";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, topicShares, type DesignContext, type PrintPart } from "../kit";
import { newPage, cell, dataTables, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "Archivo";
const H = "Archivo Black";
const INK = "#000000";
const LINE = "#8A8A8A";
const WIDTH = 515;
const PANEL = 292;
const COLS = [38, WIDTH - 88, 50];
const RIGHT = { align: AlignmentType.RIGHT };

function looks(k: number) {
  const body: RunLook = { font: F, size: 11 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const black: RunLook = { font: H, size: 13 * k, color: INK };
  const table = { caption: { ...black, size: 12.5 * k }, head: { ...bold, size: 9 * k }, cell: { ...body, size: 10 * k }, outer: rule(1.6, INK), topRule: rule(5, INK), headRule: rule(0.7, INK), rowRule: rule(0.7, INK) };
  return { body, bold, black, table };
}

function pair(left: ReturnType<typeof para>, right: string, run: RunLook, top: number, width: number) {
  const borders = { top: rule(top, INK) };
  const pad = { top: 2.5, bottom: 2.5 };
  return row([cell([left], { width: width - 74, borders, pad, middle: true }), cell([text(right, run, RIGHT)], { width: 74, borders, pad, middle: true })]);
}

function facts(c: DesignContext): Block {
  const { body, bold, black } = looks(1);
  const inner = PANEL - 18;
  const { title, unitLabel, minutes, totalMarks } = c.content;
  const all = topicShares(c.content);
  const rest = all.slice(9);
  const shares = rest.length ? [...all.slice(0, 9), { topic: `${rest.length} more ${rest.length === 1 ? "topic" : "topics"}`, marks: rest.reduce((a, r) => a + r.marks, 0), share: rest.reduce((a, r) => a + r.share, 0) }] : all;
  const small = { ...bold, size: 9.6 };
  return grid([row([cell([
    text(title, { ...black, size: title.length > 70 ? 16 : title.length > 36 ? 20 : title.length > 16 ? 25 : 32 }, { line: 0.98, after: 5 }),
    para(runs(c.subject, { ...bold, size: 10.4 }), { border: { top: { ...rule(0.7, INK), space: 4 } } }),
    text(unitLabel, { ...body, size: 9.6 }, { after: 5 }),
    grid([
      pair(text("Time", bold), `${minutes} min`, bold, 9, inner),
      pair(text("Marks", { ...black, size: 22 }, { line: 1 }), `${totalMarks}`, { ...black, size: 30 }, 0.7, inner),
      pair(para([]), "% of paper", { ...bold, size: 8.8 }, 5, inner),
      ...shares.map((r) => pair(para([...runs(r.topic, small), ...runs(`  ${r.marks} ${markWord(r.marks)}`, { ...body, size: 9.6 })]), `${r.share}%`, small, 0.7, inner)),
    ], [inner - 74, 74]),
    para(runs("Percentages are rounded, so they may not add up to 100.", { ...body, size: 8.4 }), { before: 0, border: { top: { ...rule(9, INK), space: 4 } } }),
  ], { width: PANEL, pad: { top: 6, bottom: 6, left: 8, right: 8 }, borders: { top: rule(1.8, INK), bottom: rule(1.8, INK), left: rule(1.8, INK), right: rule(1.8, INK) } })])], [PANEL]);
}

function opening(c: DesignContext): Block[] {
  const { body, bold } = looks(1);
  const side = WIDTH - PANEL - 22;
  const crest = picture(c.crest, 48);
  const fields = grid(["Name", "Class", "Date"].map((name) => row([cell([text(name, { ...bold, size: 9.4 })], { width: side, pad: { top: 5 }, borders: { bottom: rule(1.2, INK) } })], { height: 38 })), [side]);
  const beside: Block[] = [...(crest ? [para([crest], { after: 4 })] : []), ...(c.school ? [text(c.school, { ...bold, size: 10.4 }, { after: 6 })] : []), fields, gap(12), ...c.content.instructions.map((t) => text(t, { ...body, size: 10.6 * Math.min(c.k, 1.25) }, { after: 4 }))];
  return [grid([row([cell([facts(c), gap(1)], { width: PANEL + 22 }), cell(beside, { width: side })])], [PANEL + 22, side]), gap(16)];
}

function heading(number: number, topic: string, marks: number, k: number): Block {
  const { bold, black } = looks(k);
  const borders = { top: rule(9, INK), bottom: rule(0.7, INK) };
  const pad = { top: 3, bottom: 4 };
  return grid([row([
    cell([text(`${number}`, { ...black, size: 20 * Math.min(k, 1.2) }, { line: 1, keep: true })], { width: COLS[0], borders, pad, middle: true }),
    cell([text(topic, black, { line: 1, keep: true })], { width: COLS[1] - 20, borders, pad, middle: true }),
    cell([text(`${marks} ${markWord(marks)}`, bold, { ...RIGHT, keep: true })], { width: COLS[2] + 20, borders, pad, middle: true }),
  ], { whole: true })], [COLS[0], COLS[1] - 20, COLS[2] + 20]);
}

const together = (children: Block[]) => grid([row([cell([...children, gap(1)], { width: WIDTH })], { whole: true })], [WIDTH]);

function part(p: PrintPart, first: boolean, k: number, opening?: Block): Block[] {
  const { body, bold } = looks(k);
  const borders = first ? {} : { top: rule(0.7, INK) };
  const pad = { top: 6 };
  const ask = grid([row([
    cell([text(plainLabel(p.label), { ...bold, size: 12 * k })], { width: COLS[0], borders, pad }),
    cell([text(p.ask, body, { after: 3 }), ...options(p, body, bold), ...lines(Math.min(2, p.lines), WIDTH - COLS[0] - 2, LINE, 24 * k, F)], { width: COLS[1], borders, pad }),
    cell([text(`${p.marks}`, { ...bold, size: 12 * k }, RIGHT)], { width: COLS[2], borders, pad }),
  ], { whole: true })], COLS);
  return [
    opening ? together([opening, gap(1), ask]) : ask,
    gap(1),
    grid([row([cell([], { width: COLS[0] }), cell([...lines(p.lines - 2, WIDTH - COLS[0] - 2, LINE, 24 * k, F), gap(12)], { width: WIDTH - COLS[0] })])], [COLS[0], WIDTH - COLS[0]]),
    gap(1),
  ];
}

function paper(c: DesignContext): Block[] {
  const { body, black, bold, table } = looks(c.k);
  return [
    ...opening(c),
    ...c.content.caseStudies.flatMap((cs) => [para(runs(cs.title, { ...black, size: 17 * c.k }), { after: 5, keep: true, border: { top: { ...rule(9, INK), space: 6 } } }), ...cs.body.flatMap(passages).map((p) => text(p, body, { after: 7, line: 1.3 })), ...dataTables(cs, WIDTH, table, c.large), gap(12)]),
    ...c.content.questions.map(printQuestion).flatMap((q) => {
      const title = heading(q.number, q.topic, q.marks, c.k);
      const led = Boolean(q.stem || q.hasExtras);
      const tables = dataTables(q.source, WIDTH, table, c.large);
      const held = printTables(q.source).reduce((sum, t) => sum + t.rows.length, 0) <= 12;
      return [
        ...(q.newPage ? [newPage()] : []),
        ...(led ? [together([title, gap(1), ...(q.stem ? [text(q.stem, body, { before: 5, after: 5 })] : []), ...(held ? tables : [])])] : []),
        ...(held ? [] : tables),
        ...listings(q.source.listings, bold, { border: rule(4, INK), size: 8.6 * c.k }),
        ...q.parts.flatMap((p, i) => part(p, !i && !led, c.k, !i && !led ? title : undefined)),
        gap(6),
      ];
    }),
    text("End of questions", { ...looks(1).bold, size: 9.4 }),
  ];
}

function marking(c: DesignContext): Block[] {
  const { body, bold, black } = looks(c.k);
  const small = { ...body, size: 10.2 * c.k };
  const strong = { ...small, bold: true };
  const title = c.content.title;
  const thin = { top: rule(0.7, INK) };
  const pad = { top: 3, bottom: 3 };
  return [
    text(title, { ...looks(1).black, size: title.length > 36 ? 21 : 27 }, { line: 1, after: 6 }),
    para(runs(`${c.subject} mark scheme, ${c.content.totalMarks} ${markWord(c.content.totalMarks)}, ${c.content.minutes} minutes`, { ...looks(1).bold, size: 10.4 }), { border: { top: { ...rule(0.7, INK), space: 4 } } }),
    text(c.content.unitLabel, { ...looks(1).body, size: 10 }, { after: 12 }),
    ...c.content.questions.flatMap((q) => [
      heading(q.number, q.topic, q.parts.reduce((a, p) => a + p.marks, 0), c.k),
      gap(1, true),
      ...q.markScheme.flatMap((m, i) => {
        const top = i ? { top: rule(4, INK) } : {};
        return [
          grid([
            row([cell([text(q.parts.length > 1 ? plainLabel(m.label) : "", { ...bold, size: 12 * c.k })], { width: COLS[0], borders: top, pad: { top: 5, bottom: 5 } }), cell([text(schemeEntry(q, m).text, strong, { keep: true })], { width: COLS[1], borders: top, pad: { top: 5, bottom: 5 } }), cell([text(`${m.marks}`, black, RIGHT)], { width: COLS[2], borders: top, pad: { top: 4, bottom: 5 } })], { whole: true }),
            ...(m.levels ?? []).map((l) => row([cell([], { width: COLS[0] }), cell([para([...runs(`${l.level}  `, strong), ...runs(l.descriptor, small)])], { width: COLS[1], borders: thin, pad }), cell([text(l.marks, strong, RIGHT)], { width: COLS[2], borders: thin, pad })], { whole: true })),
            ...m.guidance.map((g) => {
              const line = splitCredit(g);
              return row([cell([], { width: COLS[0] }), cell([text(line.text, line.denied ? strong : small)], { width: COLS[1], borders: thin, pad }), cell([text(`${line.marks ?? ""}`, strong, RIGHT)], { width: COLS[2], borders: thin, pad })], { whole: true });
            }),
          ], COLS),
          gap(4),
          ...listings(m.listings, bold, { border: rule(4, INK), size: 8.6 * c.k }),
        ];
      }),
      ...(q.modelAnswer ? [text("Model answer", { ...black, size: 11 * c.k }, { before: 4, after: 3, keep: true }), ...paragraphs(q.modelAnswer).map((p) => text(p, small, { after: 5, line: 1.3 }))] : []),
      gap(12),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 760, bottom: 1000, left: 800, right: 800, footer: 440 } } };
const foot = (label: string) => footer(label, { font: F, size: 8.8, color: INK }, WIDTH);

export const labelWord: WordDesign = {
  fonts: [{ name: F, regular: "Archivo-Regular", bold: "Archivo-Bold" }, { name: H, regular: "ArchivoBlack-Regular" }],
  body: { font: F, size: 11 },
  paper: (c) => [{ properties: page, footers: { default: foot(c.content.title) }, children: paper(c) }],
  scheme: (c) => [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: marking(c) }],
};
