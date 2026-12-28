import "server-only";
import { Document, Page, View, renderToBuffer } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import {
  AlignmentType, BorderStyle, Document as Word, HeightRule, Packer, Paragraph, Table,
  TableCell, TableLayoutType, TableRow, TextRun, VerticalAlign, WidthType,
} from "docx";
import { prompts, responseLines, sheetsFor, tableRows, type MarkingPack, type MarkingPart } from "@/lib/studio/marking";
import { registerFonts } from "./pdf";

function fit(text: string, max: number) {
  const clean = text.trim().replace(/\s+/g, " ");
  const chars = Array.from(clean);
  const shortened = chars.length > max ? chars.slice(0, max - 1).join("") + "…" : clean;
  return shortened.replace(/(\S{35})(?=\S)/gu, "$1 ");
}

const ink = "#20396D";
const rule = "#788394";

export function markingPdf(pack: MarkingPack, part: MarkingPart) {
  registerFonts();
  return renderToBuffer(
    <Document title={pack.title} author="Setwise">
      {sheetsFor(pack, part).map(sheet => (
        <Page key={sheet.heading} size="A4" style={{ padding: 38, fontFamily: ["Inter", "Symbols"], fontSize: 10 }}>
          <Text style={{ color: ink, fontSize: 18, fontWeight: "bold" }}>{sheet.heading}</Text>
          <Text style={{ marginTop: 5, fontSize: 12 }}>{fit(pack.title, 92)}</Text>
          <Text style={{ marginTop: 4, marginBottom: 12 }}>{fit(pack.unit, 95)}</Text>
          {sheet.tables.map((grid, i) => (
            <View key={i} style={{ marginBottom: 8, borderLeft: "0.8pt solid " + rule, borderTop: "0.8pt solid " + rule }} wrap={false}>
              {tableRows(grid, sheet.kind).map((row, j) => (
                <View key={j} style={{ flexDirection: "row", borderBottom: "0.8pt solid " + rule, height: j ? 20 : 32 }}>
                  {row.map((cell, k) => (
                    <View key={k} style={{
                      flex: 1, borderRight: "0.8pt solid " + rule, justifyContent: "center",
                      backgroundColor: j === 0 ? "#EBEFF6" : "#FFFFFF",
                    }}>
                      <Text style={{ textAlign: "center", fontWeight: j ? "normal" : "bold", fontSize: 9 }}>{cell}</Text>
                    </View>
                  ))}
                </View>
              ))}
            </View>
          ))}
          {sheet.kind === "feedback" && prompts.map((prompt, i) => (
            <View key={i}>
              <Text style={{ marginTop: 13, color: ink, fontWeight: "bold", fontSize: 12 }}>{prompt}</Text>
              {Array.from({ length: responseLines(sheet)[i] }, (_, j) => (
                <View key={j} style={{ height: 22, borderBottom: "0.7pt solid " + rule }} />
              ))}
            </View>
          ))}
        </Page>
      ))}
    </Document>,
  );
}

const wordRule = { style: BorderStyle.SINGLE, color: rule.slice(1), size: 4 };
function gridTable(rows: string[][]) {
  const width = Math.floor(10365 / rows[0].length);
  return new Table({
    columnWidths: rows[0].map(() => width), layout: TableLayoutType.FIXED,
    width: { size: width * rows[0].length, type: WidthType.DXA },
    borders: {
      top: wordRule, left: wordRule, right: wordRule, bottom: wordRule, insideHorizontal: wordRule, insideVertical: wordRule,
    },
    rows: rows.map((row, i) => new TableRow({
      tableHeader: i === 0, cantSplit: true, height: { value: i ? 400 : 640, rule: HeightRule.EXACT },
      children: row.map(cell => new TableCell({
        verticalAlign: VerticalAlign.CENTER, width: { size: width, type: WidthType.DXA },
        shading: i ? undefined : { fill: "EBEFF6" },
        children: cell.split("\n").map(line => new Paragraph({
          alignment: AlignmentType.CENTER, spacing: { before: 0, after: 0 },
          children: [new TextRun({ text: line, size: 18, bold: i === 0 })],
        })),
      })),
    })),
  });
}

function heading(text: string, size: number, bold = false) {
  return new Paragraph({
    spacing: { before: 0, after: 100 },
    children: [new TextRun({ text, size, bold, color: bold ? ink.slice(1) : "111111" })],
  });
}

export function markingWord(pack: MarkingPack, part: MarkingPart) {
  return Packer.toBuffer(new Word({
    creator: "Setwise", title: pack.title,
    styles: { default: { document: { run: { font: "Arial", size: 20 } } } },
    sections: sheetsFor(pack, part).map(sheet => ({
      properties: { page: { size: { width: 11906, height: 16838 }, margin: { left: 760, right: 760, top: 760, bottom: 760 } } },
      children: [
        heading(sheet.heading, 36, true), heading(fit(pack.title, 92), 24), heading(fit(pack.unit, 95), 20),
        ...sheet.tables.flatMap(grid => [
          gridTable(tableRows(grid, sheet.kind)),
          new Paragraph({ spacing: { before: 0, after: 0, line: 140 } }),
        ]),
        ...(sheet.kind === "feedback" ? prompts.flatMap((prompt, i) => [
          heading(prompt, 24, true),
          ...Array.from({ length: responseLines(sheet)[i] }, () =>
            new Paragraph({ spacing: { before: 0, after: 0, line: 420 }, border: { bottom: wordRule, between: wordRule } })),
        ]) : []),
      ],
    })),
  }));
}
