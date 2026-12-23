import { AlignmentType } from "docx";
import { markWord, plainLabel, type DesignContext } from "../kit";
import { draw, drawAll, placed, type Drawn } from "../word-art";
import { cell, fieldRow, footer, gap, grid, para, row, rule, text, type Block, type RunLook, type WordDesign } from "../word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, spoken, type PartLook } from "../word-parts";
import { INK, RED, face, hours, small, turns } from "./clock";

const F = "Red Hat Text";
const H = "Red Hat Display Black";
const GREY = "#566067";
const LINE = "#98A1A6";
const WIDTH = 507;
const FACES = { regular: "RedHatText-Regular", heavy: "RedHatDisplay-Black" };

type Clocks = { front: Drawn; each: Map<number, Drawn> };

async function clocks(c: DesignContext, size: number): Promise<Clocks> {
  const front = await draw(face(hours(c.content), c.content.minutes, size), FACES);
  return { front, each: await drawAll(turns(c.content).map((t) => [t.number, small(t, 46)] as const)) };
}

function looks(k: number, c: DesignContext, art: Clocks): PartLook {
  const body: RunLook = { font: F, size: 10.8 * k, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const all = new Map(turns(c.content).map((t) => [t.number, t]));
  return {
    cols: [24, WIDTH - 24 - 58 * k, 58 * k],
    body,
    bold,
    small: { ...body, size: 10 * k },
    title: { ...bold, size: 10.2 * k },
    line: LINE,
    height: 24.5 * k,
    table: { caption: { ...bold, size: 10.2 * k }, head: { ...bold, size: 9.2 * k, color: "#FFFFFF" }, cell: { ...body, size: 10 * k }, headFill: INK, rowRule: rule(0.8, LINE) },
    code: { fill: "#F2F4F5", size: 8.4 * k },
    head: (q) => {
      const turn = all.get(q.number)!;
      const time = turn.start ? `Start at ${turn.start} minutes, finish by ${turn.finish}.` : `Start straight away, finish by ${turn.finish} minutes.`;
      return [grid([row([
        cell([para([placed(art.each.get(q.number)!)], { line: 1, keep: true })], { width: 52, middle: true }),
        cell([text(`${q.number}`, { font: H, size: 28, color: INK }, { line: 0.9, keep: true, align: AlignmentType.CENTER })], { width: 44, middle: true }),
        cell([text(q.topic, { ...bold, size: 14 * k }, { line: 1, keep: true }), text(`${q.marks} ${markWord(q.marks)}. ${time}`, { ...body, size: 9.6 * k, color: GREY }, { line: 1.05, keep: true })], { width: WIDTH - 96, middle: true }),
      ], { whole: true })], [52, 44, WIDTH - 96])];
    },
    label: (label) => [text(plainLabel(label), bold)],
    marks: (marks) => [text(`${marks} ${markWord(marks)}`, { ...bold, size: 9.8 * k }, RIGHT)],
    level: { rule: rule(0.8, LINE) },
    model: { borders: { top: rule(2, INK), bottom: rule(2, INK) } },
    denied: RED,
  };
}

function opening(c: DesignContext, art: Clocks, scheme: boolean): Block[] {
  const { title, unitLabel, minutes, instructions, totalMarks } = c.content;
  const body: RunLook = { font: F, size: 10.4, color: INK };
  const bold: RunLook = { ...body, bold: true };
  const left = art.front.width + 12;
  const big = scheme ? 24 : 30;
  return [
    grid([row([
      cell([para([placed(art.front)], { line: 1 })], { width: left, middle: true }),
      cell([
        ...(scheme ? [] : crestLine(c, 48, { after: 4 })),
        ...(c.school ? [text(c.school, body, { after: 5 })] : []),
        text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, size: 11.4, color: RED }, { after: 3 }),
        text(title, { font: H, size: title.length > 50 ? 18 : title.length > 24 ? big - 6 : big, color: INK }, { line: 0.95, after: 6 }),
        text(unitLabel, body, { after: scheme ? 2 : 9 }),
        ...(scheme ? [text(spoken(c, " in "), bold)] : [text(`${totalMarks} ${markWord(totalMarks)}`, { ...bold, size: 13 }), text(`${minutes} minutes`, { ...bold, size: 13 })]),
      ], { width: WIDTH - left, middle: true }),
    ])], [left, WIDTH - left]),
    gap(12),
    ...(scheme ? [] : [
      fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], WIDTH, { ...body, size: 9.4, color: GREY }, INK),
      gap(10),
      ...[...instructions, `Once round the clock is ${minutes} minutes. The numbers show when to move on.`].map((t) => text(t, { ...body, size: 10.8 * c.k }, { after: 2 })),
      gap(20),
    ]),
  ];
}

const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 800, bottom: 1100, left: 880, right: 880, footer: 480 } } };
const foot = (label: string) => footer(label, { font: F, size: 8.8, color: GREY }, WIDTH);

export const dialWord: WordDesign = {
  fonts: [{ name: F, regular: "RedHatText-Regular", bold: "RedHatText-Bold" }, { name: H, regular: "RedHatDisplay-Black" }],
  body: { font: F, size: 10.8 },
  paper: async (c) => {
    const art = await clocks(c, 252);
    const look = looks(c.k, c, art);
    return [{ properties: page, footers: { default: foot(c.content.title) }, children: [...opening(c, art, false), ...sourceBlocks(c, look, { ...look.bold, size: 14 * c.k }, WIDTH), ...questionBlocks(c, look), text("End of questions", { ...look.bold, size: 8.8 })] }];
  },
  scheme: async (c) => {
    const art = await clocks(c, 150);
    return [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...opening(c, art, true), ...schemeBlocks(c, looks(c.k, c, art))] }];
  },
};
