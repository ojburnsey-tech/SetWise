import { AlignmentType, type IBorderOptions } from "docx";
import type { Art } from "./art";
import { fit, markWord, plainLabel, type DesignContext } from "./kit";
import { draw, placed, type Drawn } from "./word-art";
import { cell, fieldRow, footer, gap, grid, para, row, rule, text, type Block, type CellLook, type RunLook, type WordDesign } from "./word-kit";
import { RIGHT, crestLine, questionBlocks, schemeBlocks, sourceBlocks, type PartLook } from "./word-parts";

export const CENTRE = { align: AlignmentType.CENTER };
export type Head = Parameters<PartLook["head"]>[0];
export type Kit = { c: DesignContext; scheme: boolean; width: number; body: RunLook; bold: RunLook; pics: Map<string, Drawn> };

export type WordPlan = {
  font: { name: string; files: string; heavy?: string };
  size: number;
  title: number;
  ink: string;
  grey: string;
  line: string;
  accent: string;
  side: number;
  label?: number;
  marks?: number;
  height?: number;
  table: { head?: string; headFill?: string; altFill?: string; fill?: string; outer?: IBorderOptions; topRule?: IBorderOptions; headRule?: IBorderOptions; rowRule?: IBorderOptions; columnRule?: IBorderOptions };
  panel: { fill?: string; border?: IBorderOptions };
  level?: IBorderOptions;
  denied?: string;
  total?: boolean;
  source?: CellLook;
  extra?: string[];
  fields?: boolean;
  art?: (c: DesignContext, scheme: boolean) => [string, Art][];
  opening: (kit: Kit) => Block[];
  head: (q: Head, kit: Kit) => Block[];
  parts?: (kit: Kit) => Partial<PartLook>;
};

export const pic = (kit: Kit, key: string, look: Parameters<typeof para>[1] = {}) => para([placed(kit.pics.get(key)!)], { line: 1, ...look });
export const worth = (marks: number) => `${marks} ${markWord(marks)}`;

export type Mast = { sizes: [number, number][]; least: number; accent?: string; ink?: string; width?: number; side?: number; title?: number };

export function masthead({ c, scheme, width, body, bold }: Kit, m: Mast) {
  const { title, unitLabel, totalMarks, minutes } = c.content;
  const across = m.width ?? width;
  const side = m.side ?? 90;
  const ink = m.ink ?? body.color;
  return grid([row([
    cell([
      text(scheme ? `${c.subject} mark scheme` : c.subject, { ...bold, color: m.accent ?? ink, size: body.size + 0.8 }, { after: 3 }),
      text(title, { ...bold, color: ink, size: m.title && !scheme ? m.title : fit(title, m.sizes, m.least) }, { line: 0.9, after: 5 }),
      text(unitLabel, { ...body, color: ink }),
      ...(c.school ? [text(c.school, { ...body, color: ink })] : []),
    ], { width: across - side, pad: { right: 12 } }),
    cell([
      text(worth(totalMarks), { ...bold, color: ink, size: body.size + 2 }, RIGHT),
      text(`${minutes} minutes`, { ...bold, color: ink, size: body.size + 2 }, RIGHT),
      ...(scheme ? [] : crestLine(c, 50, { ...RIGHT, before: 6 })),
    ], { width: side }),
  ])], [across - side, side]);
}

export function card({ width }: { width: number }, fill: string, children: Block[], pad = 20) {
  return grid([row([cell([...children, gap(1)], { width, fill, pad: { top: 18, bottom: 14, left: pad, right: pad } })])], [width]);
}

export function headRow(cells: [Block[], number, CellLook["borders"]?, string?, number?][], height?: number) {
  return grid([row(cells.map(([blocks, width, borders, fill, right]) => cell(blocks, { width, borders, fill, middle: true, pad: right ? { right } : undefined })), { whole: true, height })], cells.map(([, width]) => width));
}

export function wordPage(plan: WordPlan): WordDesign {
  const width = 595.28 - plan.side * 2;
  const { name, files } = plan.font;
  const fonts = { regular: `${files}-Regular`, heavy: plan.font.heavy ?? `${files}-Bold` };
  const page = { page: { size: { width: 11906, height: 16838 }, margin: { top: 860, bottom: 1100, left: Math.round(plan.side * 20), right: Math.round(plan.side * 20), footer: 480 } } };
  const foot = (label: string) => footer(label, { font: name, size: 9, color: plan.grey }, width, plan.total ?? true);

  async function kitOf(c: DesignContext, scheme: boolean): Promise<Kit> {
    const pics = new Map(await Promise.all((plan.art?.(c, scheme) ?? []).map(async ([key, art]) => [key, await draw(art, fonts)] as const)));
    const body: RunLook = { font: name, size: plan.size, color: plan.ink };
    return { c, scheme, width, pics, body, bold: { ...body, bold: true } };
  }

  function looks(kit: Kit): PartLook {
    const { k } = kit.c;
    const label = plan.label ?? 26;
    const marks = (plan.marks ?? 60) * k;
    const body: RunLook = { ...kit.body, size: plan.size * k };
    const bold: RunLook = { ...body, bold: true };
    const small: RunLook = { ...body, size: (plan.size - 0.6) * k };
    const { head, ...frame } = plan.table;
    return {
      cols: [label, width - label - marks, marks],
      body,
      bold,
      small,
      title: { ...bold, size: (plan.size - 0.2) * k },
      line: plan.line,
      height: 24.5 * k,
      table: { caption: { ...bold, size: (plan.size - 0.2) * k }, head: { ...bold, size: (plan.size - 1.2) * k, color: head ?? plan.ink }, cell: small, ...frame },
      code: { fill: plan.panel.fill, border: plan.panel.border, size: 8.4 * k },
      head: (q) => plan.head(q, kit),
      label: (letter) => [text(plainLabel(letter), { ...bold, color: plan.accent })],
      marks: (n) => [text(worth(n), { ...bold, size: small.size }, RIGHT)],
      level: { rule: plan.level ?? rule(0.8, plan.line) },
      model: { fill: plan.panel.fill, borders: plan.panel.border ? { top: plan.panel.border, bottom: plan.panel.border, left: plan.panel.border, right: plan.panel.border } : undefined },
      denied: plan.denied,
      ...plan.parts?.(kit),
    };
  }

  return {
    fonts: [{ name, regular: fonts.regular, bold: `${files}-Bold` }],
    body: { font: name, size: plan.size },
    paper: async (c) => {
      const kit = await kitOf(c, false);
      const look = looks(kit);
      const about = [...c.content.instructions, ...(plan.extra ?? [])];
      return [{
        properties: page,
        footers: { default: foot(c.content.title) },
        children: [
          ...plan.opening(kit),
          ...(plan.fields === false ? [] : [fieldRow([["Name", 2.4], ["Class", 1], ["Date", 1]], width, { ...kit.body, size: 9.6, color: plan.grey }, plan.ink), gap(10)]),
          ...about.map((t) => text(t, look.body, { after: 1 })),
          gap(22),
          ...sourceBlocks(c, look, { ...look.bold, size: plan.title * c.k }, width, plan.source ? { ...plan.source, width } : undefined),
          ...questionBlocks(c, look),
          text("End of questions", { ...look.bold, size: 9 }),
        ],
      }];
    },
    scheme: async (c) => {
      const kit = await kitOf(c, true);
      return [{ properties: page, footers: { default: foot(`Mark scheme: ${c.content.title}`) }, children: [...plan.opening(kit), gap(20), ...schemeBlocks(c, looks(kit))] }];
    },
  };
}
