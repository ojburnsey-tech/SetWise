import { readFileSync } from "node:fs";
import {
  AlignmentType,
  BorderStyle,
  Footer,
  HeightRule,
  ImageRun,
  LeaderType,
  LineRuleType,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableLayoutType,
  TableRow,
  TabStopType,
  TextRun,
  VerticalAlign,
  WidthType,
  type IBorderOptions,
  type IParagraphOptions,
  type ISectionOptions,
  type ITableCellOptions,
} from "docx";
import { figureBlocks } from "@/lib/figures/word";
import { NOT_OFFICIAL, codeLines, listingTitle, printTables, type Exhibits, type Listing } from "@/lib/papers/types";
import { designFontPath } from "./fonts";
import type { DesignContext, PrintPart } from "./kit";

export type Block = Paragraph | Table;
export type WordDesign = {
  fonts: { name: string; regular: string; bold?: string }[];
  body: { font: string; size: number };
  paper: (c: DesignContext) => ISectionOptions[] | Promise<ISectionOptions[]>;
  scheme: (c: DesignContext) => ISectionOptions[] | Promise<ISectionOptions[]>;
};

export const PT = 20;
export const A4_TWIPS = { width: 11906, height: 16838 };

export function embedded(design: WordDesign) {
  return design.fonts.map((f) => ({
    name: f.name,
    data: readFileSync(designFontPath(f.regular)),
    ...(f.bold ? { bold: readFileSync(designFontPath(f.bold)) } : {}),
  }));
}

export const hex = (colour: string) => colour.replace("#", "");

export type RunLook = { font: string; size: number; color?: string; bold?: boolean };

export function runs(text: string, look: RunLook) {
  return text.split("\n").map((line, i) => new TextRun({ text: line, font: look.font, size: Math.round(look.size * 2), color: look.color ? hex(look.color) : undefined, bold: look.bold, break: i ? 1 : 0 }));
}

export type ParaLook = { before?: number; after?: number; line?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType]; keep?: boolean; indent?: number; hanging?: number; border?: IParagraphOptions["border"]; shade?: string; pageBreak?: boolean; tabs?: IParagraphOptions["tabStops"] };

export function para(children: IParagraphOptions["children"], look: ParaLook = {}) {
  return new Paragraph({
    children,
    alignment: look.align,
    keepNext: look.keep,
    pageBreakBefore: look.pageBreak,
    border: look.border,
    tabStops: look.tabs,
    shading: look.shade ? { fill: hex(look.shade) } : undefined,
    indent: look.indent || look.hanging ? { left: (look.indent ?? 0) * PT, hanging: (look.hanging ?? 0) * PT } : undefined,
    spacing: { before: (look.before ?? 0) * PT, after: (look.after ?? 0) * PT, line: Math.round((look.line ?? 1.15) * 240), lineRule: LineRuleType.AUTO },
  });
}

export const text = (value: string, run: RunLook, look?: ParaLook) => para(runs(value, run), look);

export const gap = (points: number, keep = false) => new Paragraph({ children: [], keepNext: keep, spacing: { before: 0, after: 0, line: Math.max(1, points) * PT, lineRule: LineRuleType.EXACT } });

export const NONE: IBorderOptions = { style: BorderStyle.NONE, size: 0, color: "auto" };
export const rule = (points: number, colour: string, style: IBorderOptions["style"] = BorderStyle.SINGLE): IBorderOptions => ({ style, size: Math.max(2, Math.round(points * 8)), color: hex(colour) });

export type Side = "top" | "bottom" | "left" | "right";
export type CellLook = { width: number; fill?: string; borders?: Partial<Record<Side, IBorderOptions>>; pad?: Partial<Record<Side, number>>; middle?: boolean; span?: number };

export function cell(children: Block[], look: CellLook) {
  const options: ITableCellOptions = {
    children: children.length ? children : [gap(1)],
    width: { size: Math.round(look.width * PT), type: WidthType.DXA },
    columnSpan: look.span,
    verticalAlign: look.middle ? VerticalAlign.CENTER : undefined,
    shading: look.fill ? { fill: hex(look.fill) } : undefined,
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE, ...look.borders },
    margins: { marginUnitType: WidthType.DXA, top: (look.pad?.top ?? 0) * PT, bottom: (look.pad?.bottom ?? 0) * PT, left: (look.pad?.left ?? 0) * PT, right: (look.pad?.right ?? 0) * PT },
  };
  return new TableCell(options);
}

export function row(cells: TableCell[], options: { height?: number; exact?: boolean; whole?: boolean; header?: boolean } = {}) {
  return new TableRow({
    children: cells,
    cantSplit: options.whole,
    tableHeader: options.header,
    height: options.height ? { value: Math.round(options.height * PT), rule: options.exact ? HeightRule.EXACT : HeightRule.ATLEAST } : undefined,
  });
}

export function grid(rows: TableRow[], widths: number[], options: { indent?: number; align?: (typeof AlignmentType)[keyof typeof AlignmentType] } = {}) {
  return new Table({
    rows,
    layout: TableLayoutType.FIXED,
    alignment: options.align,
    indent: options.indent !== undefined ? { size: Math.round(options.indent * PT), type: WidthType.DXA } : undefined,
    width: { size: Math.round(widths.reduce((a, b) => a + b, 0) * PT), type: WidthType.DXA },
    columnWidths: widths.map((w) => Math.round(w * PT)),
    borders: { top: NONE, bottom: NONE, left: NONE, right: NONE, insideHorizontal: NONE, insideVertical: NONE },
  });
}

export function topMargin(points: number, widths: number[]) {
  return row(widths.map((width) => cell([gap(1)], { width })), { height: points, exact: true, header: true, whole: true });
}

export function lines(count: number, width: number, colour: string, height: number, font: string, leader: "underscore" | "hyphen" = "underscore"): Paragraph[] {
  return Array.from({ length: Math.max(0, count) }, () =>
    new Paragraph({
      spacing: { before: 0, after: 0, line: Math.round(height * PT), lineRule: LineRuleType.EXACT },
      tabStops: [{ type: TabStopType.RIGHT, position: Math.round(width * PT), leader: leader === "hyphen" ? LeaderType.HYPHEN : LeaderType.UNDERSCORE }],
      children: [new TextRun({ text: "\t", font, size: 16, color: hex(colour) })],
    }),
  );
}

export function picture(source: string | undefined, size: number) {
  const found = source ? /^data:image\/(png|jpe?g|gif);base64,(.+)$/.exec(source) : null;
  if (!found) return null;
  const type = found[1] === "jpeg" || found[1] === "jpg" ? "jpg" : (found[1] as "png" | "gif");
  return new ImageRun({ type, data: Buffer.from(found[2], "base64"), transformation: { width: size, height: size } });
}

const numeric = (value: string) => /^[£€$+\-−(]?\s?\d[\d,.\s]*\s?[%)a-zA-Z°/²³⁻¹Ω]{0,8}$/.test(value.trim()) || !value.trim();

export type WordTable = {
  caption: RunLook;
  head: RunLook;
  cell: RunLook;
  headFill?: string;
  fill?: string;
  altFill?: string;
  outer?: IBorderOptions;
  topRule?: IBorderOptions;
  headRule?: IBorderOptions;
  rowRule?: IBorderOptions;
  columnRule?: IBorderOptions;
};

export function dataTables(of: Exhibits, width: number, look: WordTable, large: boolean): Block[] {
  const tables = printTables(of, large ? 4 : 8).flatMap((table) => {
    const each = width / table.columns.length;
    const right = table.columns.map((_, i) => i > 0 && table.rows.every((r) => numeric(r[i] ?? "")));
    const last = table.rows.length - 1;
    const make = (value: string, i: number, run: RunLook, top: IBorderOptions | undefined, bottom: IBorderOptions | undefined, fill?: string) =>
      cell([text(value, run, { align: right[i] ? AlignmentType.RIGHT : AlignmentType.LEFT })], {
        width: each,
        fill,
        pad: { top: 3, bottom: 3, left: 5, right: 5 },
        borders: { top: top ?? NONE, bottom: bottom ?? NONE, left: i ? (look.columnRule ?? NONE) : (look.outer ?? NONE), right: i === table.columns.length - 1 ? (look.outer ?? NONE) : (look.columnRule ?? NONE) },
      });
    return [
      ...(table.caption ? [text(table.caption, look.caption, { before: 8, after: 4, keep: true })] : [gap(6)]),
      grid(
        [
          row(table.columns.map((h, i) => make(h, i, look.head, look.topRule ?? look.outer, look.headRule, look.headFill)), { whole: true, header: true }),
          ...table.rows.map((r, n) => row(table.columns.map((_, i) => make(r[i] ?? "", i, look.cell, n ? look.rowRule : look.headRule, n === last ? (look.topRule ?? look.outer ?? look.rowRule) : look.rowRule, (n % 2 ? look.altFill : undefined) ?? look.fill)), { whole: true })),
        ],
        table.columns.map(() => each),
      ),
      gap(8),
    ];
  });
  return [...tables, ...figureBlocks(of, width, large, (title) => text(title, look.caption, { before: 8, after: 4, keep: true }))];
}

export function listings(of: Listing[] | undefined, title: RunLook, look: { fill?: string; border?: IBorderOptions; size: number }): Block[] {
  return (of ?? []).flatMap((listing) => [
    text(listingTitle(listing), title, { before: 8, after: 3, keep: true }),
    new Paragraph({
      shading: look.fill ? { fill: hex(look.fill) } : undefined,
      border: look.border ? { top: { ...look.border, space: 5 }, bottom: { ...look.border, space: 5 } } : undefined,
      spacing: { before: 60, after: 160, line: 264 },
      children: codeLines(listing).map((line, i) => new TextRun({ text: line, font: "Courier New", size: Math.round(look.size * 2), break: i ? 1 : 0 })),
    }),
  ]);
}

export function options(p: PrintPart, run: RunLook, box: RunLook, indent = 0): Paragraph[] {
  return p.options.map((o) => para([...runs(`☐  ${o.letter}`, { ...box, font: "Segoe UI Symbol" }), ...runs(`   ${o.text}`, run)], { before: 4, indent }));
}

export function footer(left: string, run: RunLook, width: number, total = true, border?: IBorderOptions) {
  const style = { font: run.font, size: Math.round(run.size * 2), color: run.color ? hex(run.color) : undefined, bold: run.bold };
  return new Footer({
    children: [
      new Paragraph({
        border: border ? { top: { ...border, space: 6 } } : undefined,
        tabStops: [{ type: TabStopType.RIGHT, position: Math.round(width * PT) }],
        children: [new TextRun({ ...style, text: `${left}\t` }), new TextRun({ ...style, children: total ? [PageNumber.CURRENT, " / ", PageNumber.TOTAL_PAGES] : [PageNumber.CURRENT] })],
      }),
      new Paragraph({ alignment: AlignmentType.CENTER, children: [new TextRun({ ...style, size: 14, text: NOT_OFFICIAL })] }),
    ],
  });
}

export function fieldRow(names: [string, number][], width: number, run: RunLook, colour: string) {
  const sum = names.reduce((a, [, w]) => a + w, 0);
  const widths = names.map(([, w]) => (width * w) / sum);
  return grid([row(names.map(([name], i) => cell([text(name, run, { before: 12 })], { width: widths[i], borders: { bottom: rule(1, colour) }, pad: { bottom: 2, right: 8 } })))], widths);
}
