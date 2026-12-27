import { AlignmentType, BorderStyle, HeightRule, ImageRun, Paragraph, ShadingType, Table, TableCell, TableLayoutType, TableRow, TextRun, WidthType } from "docx";
import { TABLE_ROW, printedSpace, spaceArt, spaceHeight, spaceInWords, type Placed } from "@/lib/papers/space";
import type { PaperContent } from "@/lib/papers/types";
import { draw, type Drawn } from "./word-art";

const FONTS = { regular: "../DejaVuSans", heavy: "../DejaVuSans-Bold" };
const PT = 20;
const PIXELS = 96 / 72;
const KEPT = 200;
const EDGE = { style: BorderStyle.SINGLE, size: 6, color: "2A2F38" };
const EDGES = { top: EDGE, bottom: EDGE, left: EDGE, right: EDGE };
const WHITE = { type: ShadingType.CLEAR, fill: "FFFFFF" };

const drawings = new Map<string, Drawn>();
const keyOf = ({ space, lines }: Placed) => JSON.stringify([space, lines]);

export async function drawSpaces(content: PaperContent) {
  for (const q of content.questions) {
    for (const part of q.parts) {
      const space = printedSpace(part);
      if (space?.kind !== "squares" && space?.kind !== "axes") continue;
      const key = keyOf({ space, lines: part.answerLines });
      const drawn = drawings.get(key) ?? await draw(spaceArt(space, part.answerLines), FONTS);
      drawings.delete(key);
      drawings.set(key, drawn);
      if (drawings.size > KEPT) drawings.delete(drawings.keys().next().value!);
    }
  }
}

function filled(columns: number, rows: { height: number; names?: string[] }[], width: number, indent = 0) {
  const each = Math.round((width * PT) / columns);
  return new Table({
    layout: TableLayoutType.FIXED,
    indent: indent ? { size: Math.round(indent * PT), type: WidthType.DXA } : undefined,
    width: { size: each * columns, type: WidthType.DXA },
    columnWidths: Array.from({ length: columns }, () => each),
    rows: rows.map(({ height, names }, r) => new TableRow({
      cantSplit: true,
      height: { value: Math.round(height * PT), rule: HeightRule.ATLEAST },
      children: Array.from({ length: columns }, (_, i) => new TableCell({
        width: { size: each, type: WidthType.DXA },
        borders: EDGES,
        shading: WHITE,
        margins: { marginUnitType: WidthType.DXA, top: 60, bottom: 60, left: 100, right: 100 },
        children: [new Paragraph({ keepNext: r < rows.length - 1, alignment: AlignmentType.LEFT, children: names?.[i] ? [new TextRun({ text: names[i], size: 20 })] : [] })],
      })),
    })),
  });
}

export function spaceBlocks(placed: Placed, width: number, indent = 0): (Paragraph | Table)[] {
  const { space, lines } = placed;
  const after = new Paragraph({ children: [], spacing: { before: 0, after: 80, line: 40 } });
  const room = Math.max(60, width - 4);
  if (space.kind === "box") return [filled(1, [{ height: spaceHeight(space, lines) }], room, indent), after];
  if (space.kind === "table") {
    const headed = space.columns.some((name) => name.trim());
    return [filled(space.columns.length, [...(headed ? [{ height: TABLE_ROW, names: space.columns }] : []), ...Array.from({ length: space.rows }, () => ({ height: TABLE_ROW }))], room, indent), after];
  }
  const drawn = drawings.get(keyOf(placed));
  if (!drawn) throw new Error("Draw the answer spaces before laying out the pages");
  const scale = Math.min(1, room / drawn.width) * PIXELS;
  const name = spaceInWords(space);
  return [new Paragraph({
    spacing: { before: 100, after: 120 },
    indent: indent ? { left: Math.round(indent * PT) } : undefined,
    children: [new ImageRun({
      type: drawn.type, data: drawn.data,
      transformation: { width: Math.round(drawn.width * scale), height: Math.round(drawn.height * scale) },
      altText: { name, title: name, description: name },
    })],
  })];
}
