import "server-only";
import { Document, Page, View, renderToBuffer } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { BorderStyle, Document as Word, Packer, PageOrientation, Paragraph, TextRun } from "docx";
import type { Starter } from "@/lib/starters";
import { NOT_OFFICIAL } from "@/lib/papers/types";
import { selectQuestions } from "@/lib/starters/selection";
import { registerFonts } from "./pdf";

export type StarterSide = "questions" | "answers";
const colour = "#20396D";
const guidance = "Work from memory. Explain two of your answers, then check all five.";
const footer = "Setwise   ·   " + NOT_OFFICIAL;

function headings(set: Starter, order: number[], side: StarterSide) {
  const reference = "Set " + order.map(n => n + 1).join("");
  const answers = side === "answers";
  return {
    answers,
    course: set.course + "   ·   " + reference,
    title: set.title,
    line: answers ? "Suggested answers" : "10 minutes   ·   " + guidance,
    rows: selectQuestions(set, order),
  };
}

export function starterPdf(set: Starter, order: number[], side: StarterSide) {
  registerFonts();
  const { answers, course, title, line, rows } = headings(set, order, side);
  return renderToBuffer(
    <Document title={title} author="Setwise">
      <Page size="A4" orientation={answers ? "landscape" : "portrait"}
        style={{ padding: answers ? 32 : 42, fontFamily: ["Inter", "Symbols"], fontSize: 11, color: "#15171C" }}>
        <Text style={{ color: colour, fontWeight: "bold", fontSize: 11 }}>{course}</Text>
        <Text style={{ fontWeight: "bold", fontSize: 21, marginTop: 6 }}>{title}</Text>
        <Text style={{ color: colour, fontSize: answers ? 15 : 11, marginTop: 5, marginBottom: 13 }}>{line}</Text>
        {rows.map(([q, a], i) => (
          <View key={i} wrap={false} style={{ flexDirection: "row", borderTop: "0.8pt solid #9CA6B8", paddingTop: 10, marginBottom: answers ? 11 : 26 }}>
            <Text style={{ width: 30, fontSize: 15, fontWeight: "bold", color: colour }}>{i + 1}</Text>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: answers ? 12 : 13, lineHeight: 1.35 }}>{q}</Text>
              {answers ?
                <Text style={{ fontWeight: "bold", marginTop: 4, fontSize: 17, lineHeight: 1.25 }}>{a}</Text> :
                [0,1].map(n => <View key={n} style={{ height: 26, borderBottom: "0.7pt solid #8692A7" }} />)}
            </View>
          </View>
        ))}
        <Text style={{ position: "absolute", left: answers ? 32 : 42, bottom: 21, fontSize: 9, color: "#394659" }}>
          {footer}
        </Text>
      </Page>
    </Document>,
  );
}

export function starterWord(set: Starter, order: number[], side: StarterSide) {
  const { answers, course, title, line, rows } = headings(set, order, side);
  const margin = answers ? 630 : 840;
  const text = (value: string, size: number, bold = false, ink = false) =>
    new TextRun({ text: value, font: "Arial", size, bold, color: ink ? colour.slice(1) : "15171C" });
  const rule = { style: BorderStyle.SINGLE, size: 5, color: "8692A7" };
  return Packer.toBuffer(new Word({
    title, creator: "Setwise",
    sections: [{
      properties: { page: {
        size: { width: 11906, height: 16838, orientation: answers ? PageOrientation.LANDSCAPE : PageOrientation.PORTRAIT },
        margin: { left: margin, right: margin, top: margin, bottom: margin },
      } },
      children: [
        new Paragraph({ children: [text(course, 22, true, true)] }),
        new Paragraph({ spacing: { before: 60, after: 80 }, children: [text(title, 40, true)] }),
        new Paragraph({ spacing: { after: 140 }, children: [text(line, answers ? 30 : 22, false, true)] }),
        ...rows.flatMap(([question, answer], i) => [
          new Paragraph({
            keepNext: true, spacing: { before: answers ? 150 : 320, after: 70 },
            children: [text((i + 1) + ".   ", 26, true, true), text(question, answers ? 23 : 26)],
          }),
          ...(answers ? [
            new Paragraph({ indent: { left: 440 }, children: [text(answer, 32, true)] }),
          ] : [0,1].map(() => new Paragraph({
            spacing: { line: 480 }, border: { bottom: rule, between: rule }, indent: { left: 440 },
          }))),
        ]),
        new Paragraph({ spacing: { before: 260 }, children: [text(footer, 18)] }),
      ],
    }],
  }));
}
