import { AlignmentType } from "docx";
import { markWord, paragraphs, passages, plainLabel, printQuestion, schedule, schemeEntry, splitCredit, type DesignContext } from "../kit";
import { BREAK, pagedGrid, cell, dataTables, fieldRow, footer, gap, grid, lines, listings, options, para, picture, row, rule, runs, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { lineColours } from "./pdf";

const F = "Overpass";
const BLACK = "Overpass Black";
const INK = "#101418";
const GREY = "#EDEFF1";
const WIDTH = 499;
const TRACK = 34;
const MAIN = WIDTH - TRACK;

function looks(k: number) {
  const body: RunLook = { font: F, size: 11.4 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const heavy: RunLook = { ...body, font: BLACK };
  const table = { caption: { ...bold, size: 10.6 * k }, head: { ...bold, size: 10 * k, color: "#FFFFFF" }, cell: { ...body, size: 10.4 * k }, headFill: INK, altFill: GREY };
  return { body, bold, heavy, table };
}

function banner(c: DesignContext, scheme: boolean): Block[] {
  const { body, heavy } = looks(1);
  const white = { ...body, color: "#FFFFFF" };
  const crest = picture(c.crest, 50);
  const title = c.content.title;
  return [
    grid([row([
      cell([
        text(scheme ? `${c.subject} mark scheme` : c.subject, { ...white, size: 12.5 }, { after: 3 }),
        text(title, { ...heavy, color: "#FFFFFF", size: title.length > 44 ? 23 : 31 }, { line: 1, after: 5 }),
        text(c.content.unitLabel, { ...white, size: 10.5 }, { after: 8 }),
        text(`${c.content.minutes} minutes    ${c.content.totalMarks} ${markWord(c.content.totalMarks)}${c.school ? `    ${c.school}` : ""}`, { ...white, bold: true }),
      ], { width: 500, fill: INK, pad: { left: 48, top: 30, bottom: 20, right: 10 } }),
      cell(crest ? [para([crest], { align: AlignmentType.CENTER })] : [], { width: 95, fill: INK, middle: true }),
    ])], [500, 95], { indent: -48 }),
    gap(10),
  ];
}

function map(c: DesignContext, colours: string[]): Block[] {
  const { body, bold, heavy } = looks(1);
  const stops = schedule(c.content);
  if (stops.length < 2) return [];
  const per = stops.length <= 4 ? stops.length : stops.length <= 8 ? 4 : 5;
  const each = WIDTH / per;
  return Array.from({ length: Math.ceil(stops.length / per) }, (_, r) => {
    const group = stops.slice(r * per, r * per + per);
    const widths = Array.from({ length: per }, () => each);
    const pad = <T,>(make: (i: number) => T, blank: () => T) => widths.map((_, i) => (i < group.length ? make(i) : blank()));
    const empty = () => cell([], { width: each });
    return [
      grid([
        row(pad((i) => cell([gap(6)], { width: each, fill: colours[r * per + i] }), empty), { height: 7, exact: true }),
        row(pad((i) => cell([
          para([...runs(`${group[i].number}  `, { ...heavy, size: 14, color: colours[r * per + i] }), ...runs(group[i].topic, { ...bold, size: 9.6 })], { before: 4 }),
          text(`${group[i].marks} ${markWord(group[i].marks)}, by ${group[i].by} min`, { ...body, size: 9 }),
        ], { width: each, pad: { right: 6 } }), empty)),
      ], widths),
      gap(9),
    ];
  }).flat();
}

function track(left: Block[], main: Block[], colour: string, whole = false) {
  return row([cell(left, { width: TRACK, borders: { left: rule(6, colour) }, pad: { left: 9 } }), cell(main, { width: MAIN })], { whole });
}

function station(q: { number: number; topic: string }, colour: string, k: number, by?: number) {
  const { body, heavy } = looks(k);
  return track(
    [text(`${q.number}`, { ...heavy, size: 17 }, { before: 9, keep: true })],
    [para([...runs(q.topic, { ...heavy, size: 14.5 * k, color: colour }), ...runs(by ? `\tFinish by ${by} min` : "", { ...body, size: 9.6 * k })], { before: 10, after: 5, keep: true, tabs: [{ type: "right", position: MAIN * 20 }] })],
    colour,
    true,
  );
}

function flow(c: DesignContext): Block[] {
  const { body, bold, heavy, table } = looks(c.k);
  const stops = schedule(c.content);
  const colours = lineColours(stops.map((s) => s.topic));
  const box = rule(2, INK);
  const out: Block[] = c.content.caseStudies.flatMap((cs) => [
    grid([row([cell([text(cs.title, { ...heavy, size: 16 * c.k }, { after: 6, keep: true }), ...cs.body.flatMap(passages).map((p) => text(p, body, { after: 7 })), ...dataTables(cs, WIDTH - 32, table, c.large)], { width: WIDTH, pad: { left: 16, right: 16, top: 12, bottom: 8 }, borders: { top: box, bottom: box, left: box, right: box } })])], [WIDTH]),
    gap(14),
  ]);
  const rows = c.content.questions.map(printQuestion).flatMap((q, i) => {
    const colour = colours[i];
    return [
      ...(q.newPage ? [BREAK] as const : []),
      station(q, colour, c.k, stops[i].by),
      ...(q.stem || q.hasExtras ? [track([], [...(q.stem ? [text(q.stem, body, { after: 5, keep: true })] : []), ...dataTables(q.source, MAIN, table, c.large), ...listings(q.source.listings, bold, { fill: GREY, size: 9 * c.k }), gap(4)], colour)] : []),
      ...q.parts.flatMap((p) => [track(
        [text(plainLabel(p.label), { ...heavy, size: 12 * c.k })],
        [para([...runs(p.ask, body), ...runs(`   ${p.marks}\u00a0${markWord(p.marks)}`, { ...bold, color: colour, size: 10.4 * c.k })], { after: 2 }), ...options(p, body, bold), ...lines(Math.min(2, p.lines), MAIN, "#A5ABB2", 23 * c.k, F)],
        colour,
        true,
      ), track([], [...lines(p.lines - 2, MAIN, "#A5ABB2", 23 * c.k, F), gap(14)], colour)]),
    ];
  });
  out.push(...pagedGrid(rows, [TRACK, MAIN]), text("End of the questions", bold, { before: 6, border: { top: { ...rule(6, INK), space: 4 } } }));
  return out;
}

function marking(c: DesignContext): Block[] {
  const { body, bold, heavy } = looks(c.k);
  const small = { ...body, size: 10.6 * c.k };
  const colours = lineColours(c.content.questions.map((q) => q.topic));
  const rows = c.content.questions.flatMap((q, i) => {
    const colour = colours[i];
    return [
      station(q, colour, c.k),
      ...q.markScheme.flatMap((m) => [
        track([text(q.parts.length > 1 ? plainLabel(m.label) : "", { ...heavy, size: 12 * c.k }, { before: 4 })], [para([...runs(schemeEntry(q, m).text, { ...small, bold: true }), ...runs(`   ${m.marks} ${markWord(m.marks)}`, { ...small, bold: true, color: colour })], { before: 4, after: 4, keep: true })], colour, true),
        ...(m.levels?.length ? [track([], [grid(m.levels.map((l) => row([cell([text(l.level, { ...bold, size: 10 * c.k, color: "#FFFFFF" }), text(`${l.marks} marks`, { ...body, size: 9.6 * c.k, color: "#FFFFFF" })], { width: 84, fill: INK, pad: { left: 7, top: 4, bottom: 4 }, borders: { bottom: rule(2, "#FFFFFF") } }), cell([text(l.descriptor, { ...body, size: 10.2 * c.k })], { width: MAIN - 84, fill: GREY, pad: { left: 8, right: 8, top: 4, bottom: 4 }, borders: { bottom: rule(2, "#FFFFFF") } })], { whole: true })), [84, MAIN - 84]), gap(5)], colour)] : []),
        ...m.guidance.map((g) => {
          const line = splitCredit(g);
          return track([text(line.marks === undefined ? "" : `${line.marks}`, { ...heavy, size: 10.6 * c.k, color: colour }, { align: AlignmentType.CENTER })], [text(line.text, { ...small, bold: line.denied }, { after: 2 })], colour, true);
        }),
        ...(m.listings?.length ? [track([], listings(m.listings, bold, { fill: GREY, size: 9 * c.k }), colour)] : []),
      ]),
      ...(q.modelAnswer ? [...paragraphs(q.modelAnswer).map((p, n) => track([], [...(n ? [] : [text("Model answer", bold, { before: 8, after: 3 })]), text(p, small, { after: 4 })], colour, !n && p.length < 900)), track([], [gap(6)], colour)] : []),
    ];
  });
  return [grid(rows, [TRACK, MAIN]), text(`${c.content.totalMarks} marks in total`, bold, { before: 6, border: { top: { ...rule(6, INK), space: 4 } } })];
}

const properties = (top: number) => ({ page: { size: { width: 11906, height: 16838 }, margin: { top, bottom: 1000, left: 960, right: 960, footer: 460 } } });

export const routeWord: WordDesign = {
  fonts: [{ name: F, regular: "Overpass-Regular", bold: "Overpass-Bold" }, { name: BLACK, regular: "Overpass-Black" }],
  body: { font: F, size: 11.4 },
  paper: (c) => {
    const { body, bold } = looks(1);
    const colours = lineColours(schedule(c.content).map((s) => s.topic));
    return [{
      properties: properties(480),
      footers: { default: footer(c.content.title, { ...body, size: 9 }, WIDTH) },
      children: [...banner(c, false), fieldRow([["Name", 2.6], ["Class", 1], ["Date", 1]], WIDTH, { ...bold, size: 11 }, INK), gap(14), ...map(c, colours), ...c.content.instructions.map((t) => text(t, { ...body, size: 11 * c.k }, { after: 3 })), gap(10), ...flow(c)],
    }];
  },
  scheme: (c) => [{ properties: properties(480), footers: { default: footer(`Mark scheme: ${c.content.title}`, { ...looks(1).body, size: 9 }, WIDTH) }, children: [...banner(c, true), ...marking(c)] }],
};
