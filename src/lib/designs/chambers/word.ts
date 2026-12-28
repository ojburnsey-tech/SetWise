import type { ISectionOptions } from "docx";
import { figuresOf } from "@/lib/figures/types";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schedule, schemeEntry, splitCredit, type DesignContext } from "../kit";
import { BREAK, pagedGrid, cell, dataTables, fieldRow, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, topMargin, type Block, type RunLook, type WordDesign } from "../word-kit";

const F = "STIX Two Text";
const INK = "#16211D";
const GREEN = "#17493A";
const HAIR = "#9DB0A8";
const MAIN = 442;
const RAIL = 99;
const LEFT = 54;
const COLS = [MAIN, RAIL];

const page = (top = 48) => ({ size: { width: 11906, height: 16838 }, margin: { top: top * 20, bottom: 48 * 20, left: LEFT * 20, right: 0, footer: 480 } });

function looks(k: number) {
  const body: RunLook = { font: F, size: 11.5 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const table = { caption: { ...bold, size: 10.5 * k }, head: { ...bold, size: 10 * k }, cell: { ...body, size: 10 * k }, topRule: rule(1.4, INK), headRule: rule(0.6, INK), rowRule: rule(0.4, HAIR) };
  return { body, bold, green: { ...bold, color: GREEN }, table };
}

function split(main: Block[], rail: Block[], whole = false) {
  return row([cell(main, { width: MAIN, pad: { right: 18 } }), cell(rail, { width: RAIL, pad: { left: 14 }, borders: { left: rule(0.8, HAIR) } })], { whole });
}

function headBlock(c: DesignContext, scheme: boolean): Block[] {
  const { body, bold } = looks(1);
  const crest = picture(c.crest, 48);
  const white = { font: F, color: "#FFFFFF" };
  const full = !scheme && c.content.totalMarks > 20;
  const main: Block[] = [
    ...(crest ? [para([crest])] : []),
    text(c.school ?? "", { ...bold, size: 12 }, { after: full ? 130 : 16 }),
    text(scheme ? `${c.subject} mark scheme` : c.subject, { ...body, size: 14, color: GREEN }, { after: 4 }),
    text(c.content.title, { ...bold, size: full ? 30 : 23 }, { after: 8, line: 1 }),
    text(c.content.unitLabel, { ...body, size: 12 }, { after: 14 }),
  ];
  if (!scheme) {
    main.push(fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], MAIN - 30, { ...body, size: 9.5 }, INK), gap(full ? 150 : 16));
    main.push(...c.content.instructions.map((line) => text(line, { ...body, size: 11 * c.k }, { after: 3 })));
    if (full) {
      const parts = c.content.questions.length < 4 ? c.content.questions.flatMap((q) => q.parts.map((p) => ({ n: `${q.number}${q.parts.length > 1 ? plainLabel(p.label) : ""}`, m: p.marks }))) : schedule(c.content).map((s) => ({ n: `${s.number}`, m: s.marks }));
      const rows = [...parts.slice(0, 14), { n: "Total", m: c.content.totalMarks }];
      const each = (MAIN - 86) / rows.length;
      const line = (label: string, values: string[], strong: boolean, height?: number, top = rule(0.5, HAIR)) =>
        row([cell([text(label, { ...body, size: 9 })], { width: 56, borders: { top, bottom: rule(0.5, HAIR) } }), ...values.map((v) => cell([text(v, { ...(strong ? bold : body), size: 9 })], { width: each, pad: { left: 4 }, borders: { left: rule(0.5, HAIR), top, bottom: rule(0.5, HAIR) } }))], { height });
      if (parts.length <= 14) main.push(gap(16), grid([line("Question", rows.map((r) => r.n), true, undefined, rule(1.4, INK)), line("Out of", rows.map((r) => `${r.m}`), false), line("Awarded", rows.map(() => ""), false, 26)], [56, ...rows.map(() => each)]));
    }
  }
  const rail: Block[] = [
    ...(full ? [gap(500)] : [gap(40)]),
    text(`${c.content.totalMarks}`, { ...white, size: 34, bold: true }, { line: 1 }),
    text(markWord(c.content.totalMarks), { ...white, size: 11 }, { after: 10 }),
    text(`${c.content.minutes}`, { ...white, size: 34, bold: true }, { line: 1 }),
    text("minutes", { ...white, size: 11 }, { after: 10 }),
  ];
  return [grid([row([cell(main, { width: MAIN, pad: { right: 24, top: 36 } }), cell(rail, { width: RAIL, fill: GREEN, pad: { left: 14 } })], full ? { height: 822 } : {})], COLS)];
}

function flow(c: DesignContext, top = false): Block[] {
  const { body, bold, green, table } = looks(c.k);
  const w = MAIN - 48;
  const rows: Parameters<typeof pagedGrid>[0] = top ? [topMargin(34, COLS)] : [];
  for (const cs of c.content.caseStudies) {
    rows.push(split([text(cs.title, { ...bold, size: 17 * c.k }, { indent: 26, after: 8 })], [], true));
    cs.body.flatMap(passages).forEach((p, i) => rows.push(split([para([...runs(`${i + 1}\t`, { ...body, size: 9 * c.k, color: GREEN }), ...runs(p, body)], { indent: 26, hanging: 26, after: 7, tabs: [{ type: "left", position: 520 }] })], [])));
    if (cs.tables?.length || cs.data || figuresOf(cs).length) rows.push(split([...dataTables(cs, w, table, c.large), gap(16)], []));
  }
  for (const q of c.content.questions.map(printQuestion)) {
    const lead = Boolean(q.stem || q.hasExtras);
    if (q.newPage) rows.push(BREAK);
    if (lead) rows.push(split([para([...runs(`${q.number}\t`, { ...bold, size: 15 * c.k }), ...runs(q.stem ?? "", body)], { before: 14, indent: 26, hanging: 26, after: 6, keep: true, tabs: [{ type: "left", position: 520 }] }), ...dataTables(q.source, w, table, c.large), ...listings(q.source.listings, bold, { border: rule(1.2, INK), size: 9 * c.k })], []));
    q.parts.forEach((p, i) => {
      const number = !lead && !i ? `${q.number}` : "";
      rows.push(split([
        para([...runs(`${number}\t`, { ...bold, size: 15 * c.k }), ...runs(p.label ? `${p.label}  ` : "", bold), ...runs(p.ask, body)], { before: 12, after: 4, indent: 26, hanging: 26, tabs: [{ type: "left", position: 520 }] }),
        ...options(p, body, bold, 26),
        ...lines(Math.min(2, p.lines), MAIN - 24, "#8C9994", 24 * c.k, F),
      ], [text(`☐  / ${p.marks}`, { ...bold, size: Math.min(15, 14 * c.k), font: F }, { before: 12 })], true));
      rows.push(split([...lines(p.lines - 2, MAIN - 24, "#8C9994", 24 * c.k, F), gap(10)], []));
    });
  }
  rows.push(split([text("End of questions", { ...green, size: 10 }, { before: 8 })], []));
  return pagedGrid(rows, COLS);
}

function marking(c: DesignContext): Block[] {
  const { body, bold, green } = looks(c.k);
  const small = { ...body, size: 11 * c.k };
  const rows = c.content.questions.flatMap((q) => [
    ...q.markScheme.flatMap((m) => [
      split([para([...runs(`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}\t`, { ...bold, size: 13 * c.k }), ...runs(schemeEntry(q, m).text, { ...bold, size: 11 * c.k })], { before: 14, after: 4, indent: 34, hanging: 34, keep: true, tabs: [{ type: "left", position: 680 }] })], [text(`${m.marks} ${markWord(m.marks)}`, bold, { before: 14 })], true),
      ...(m.levels ?? []).map((l) => split([para([...runs(`${l.level}  `, { ...bold, size: 10.5 * c.k }), ...runs(l.descriptor, { ...body, size: 10.5 * c.k })], { indent: 34, before: 3, after: 3, border: { bottom: { ...rule(0.4, HAIR), space: 3 } } })], [text(l.marks, { ...green, size: 10.5 * c.k }, { before: 3 })], true)),
      ...m.guidance.map((g) => {
        const line = splitCredit(g);
        return split([text(line.text, line.denied ? { ...small, color: GREEN } : small, { indent: 34, after: 3 })], line.marks !== undefined ? [text(`${line.marks}`, green)] : [], true);
      }),
      ...(m.listings?.length ? [split(listings(m.listings, bold, { border: rule(1.2, INK), size: 9 * c.k }), [])] : []),
    ]),
    ...(q.modelAnswer ? paragraphs(q.modelAnswer).map((p, i) => split([...(i ? [] : [text("Model answer", green, { before: 10, after: 3, indent: 34 })]), text(p, small, { indent: 34, after: 4 })], [], !i && p.length < 900)) : []),
  ]);
  return [grid([topMargin(34, COLS), ...rows], COLS)];
}

const foot = (c: DesignContext) => footer(c.subject, { font: F, size: 9, color: GREEN }, 495);

export const chambersWord: WordDesign = {
  fonts: [{ name: F, regular: "STIXTwoText-Regular", bold: "STIXTwoText-Bold" }],
  body: { font: F, size: 11.5 },
  paper: (c) => {
    const out: ISectionOptions[] = [{ properties: { page: { ...page(0), margin: { ...page(0).margin, bottom: 0, footer: 0 } } }, children: headBlock(c, false) }];
    if (c.content.totalMarks <= 20) return [{ properties: { page: page(0) }, footers: { default: foot(c) }, children: [...headBlock(c, false), gap(1), ...flow(c, true)] }];
    return [...out, { properties: { page: page() }, footers: { default: foot(c) }, children: flow(c) }];
  },
  scheme: (c) => [{ properties: { page: page(0) }, footers: { default: foot(c) }, children: [...headBlock(c, true), gap(1), ...marking(c)] }],
};
