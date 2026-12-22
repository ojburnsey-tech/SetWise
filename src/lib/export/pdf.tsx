import "server-only";
import path from "node:path";
import { Document, Font, Image as PdfImage, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import type { PaperContent, Question } from "@/lib/papers/types";
import { partTotal, printTables } from "@/lib/papers/types";
import type { TemplateStyle } from "@/lib/templates";

let registered = false;

function registerFonts() {
  if (registered) return;
  const dir = path.join(process.cwd(), "assets", "fonts");
  const fam = (family: string, file: string) =>
    Font.register({
      family,
      fonts: [
        { src: path.join(dir, `${file}-latin-400-normal.woff`), fontWeight: "normal" },
        { src: path.join(dir, `${file}-latin-700-normal.woff`), fontWeight: "bold" },
      ],
    });
  fam("Inter", "inter");
  fam("Atkinson", "atkinson-hyperlegible");
  fam("Lora", "lora");
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

function boldFamily(f: string) {
  if (f === "Helvetica") return "Helvetica-Bold";
  if (f === "Times-Roman") return "Times-Bold";
  return f;
}

export type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean };

export type PdfOptions = {
  content: PaperContent;
  style: TemplateStyle;
  branding?: Branding;
  levelLabel: string;
  subjectLabel: string;
  enlarged?: boolean;
  what: "paper" | "markscheme" | "both";
};

function makeStyles(o: PdfOptions) {
  const s = o.enlarged ? 1.4 : 1;
  const body = o.style.bodyFont;
  const head = o.style.headingWeight === "bold" ? boldFamily(o.style.headingFont) : o.style.headingFont;
  const headWeight = o.style.headingWeight === "bold" && !["Helvetica", "Times-Roman"].includes(o.style.headingFont) ? "bold" : "normal";
  const bodyBold = boldFamily(body);
  const bodyBoldWeight = ["Helvetica", "Times-Roman"].includes(body) ? "normal" : "bold";
  return StyleSheet.create({
    page: { paddingTop: 48, paddingBottom: 56, paddingHorizontal: 54, fontFamily: body, fontSize: 11 * s, lineHeight: 1.45, color: "#111111" },
    kicker: { fontSize: 9 * s, letterSpacing: 0.6, color: o.style.accent },
    title: { fontFamily: head, fontWeight: headWeight, fontSize: 20 * s, lineHeight: 1.2, marginTop: 4, color: o.style.accent },
    unit: { fontFamily: head, fontWeight: headWeight, fontSize: 13 * s, marginTop: 2 },
    meta: { fontSize: 10 * s, marginTop: 6 },
    rule: { height: 1.5, backgroundColor: "#111111", marginVertical: 12 },
    box: { borderWidth: 1, borderColor: "#111111", padding: 10, marginTop: 10 },
    boxHead: { fontFamily: bodyBold, fontWeight: bodyBoldWeight, marginBottom: 4 },
    bullet: { marginBottom: 2 },
    csTitle: { fontFamily: head, fontWeight: headWeight, fontSize: 13 * s, marginBottom: 6, color: o.style.accent },
    para: { marginBottom: 7 },
    table: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: "#111111", marginTop: 6, marginBottom: 10 },
    tr: { flexDirection: "row" },
    td: { flex: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#111111", padding: 4, fontSize: 10 * s },
    th: { flex: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#111111", padding: 4, fontSize: 10 * s, fontFamily: bodyBold, fontWeight: bodyBoldWeight },
    caption: { fontSize: 10 * s, fontFamily: bodyBold, fontWeight: bodyBoldWeight },
    qRow: { flexDirection: "row", marginTop: 12 },
    qNum: { width: 22, fontFamily: bodyBold, fontWeight: bodyBoldWeight },
    qBody: { flex: 1 },
    marks: { width: 34, textAlign: "right", fontFamily: bodyBold, fontWeight: bodyBoldWeight },
    partRow: { flexDirection: "row", marginTop: 6, paddingLeft: 22 },
    partLabel: { width: 24 },
    line: { borderBottomWidth: 0.6, borderBottomColor: "#777777", borderBottomStyle: "dotted", height: 22 * s, marginLeft: 46 },
    footer: { position: "absolute", bottom: 26, left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", fontSize: 8 * s, color: "#555555" },
    crest: { width: 44, height: 44, objectFit: "contain" },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    msHead: { fontFamily: bodyBold, fontWeight: bodyBoldWeight, marginTop: 10 },
    level: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#999999", paddingVertical: 3 },
    levelName: { width: 60, fontFamily: bodyBold, fontWeight: bodyBoldWeight, fontSize: 10 * s },
    levelMarks: { width: 50, fontSize: 10 * s },
    levelDesc: { flex: 1, fontSize: 10 * s },
    model: { marginTop: 6, padding: 8, backgroundColor: "#F3F4F6", fontSize: 10 * s },
  });
}

type S = ReturnType<typeof makeStyles>;

function Footer({ s, label }: { s: S; label: string }) {
  return (
    <View style={s.footer} fixed>
      <Text>{label}</Text>
      <Text render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </View>
  );
}

function Cover({ o, s, heading }: { o: PdfOptions; s: S; heading: string }) {
  const c = o.content;
  const crest = o.branding?.crestOnPapers !== false && o.branding?.crest;
  return (
    <View>
      <View style={s.headerRow}>
        <View>
          <Text style={s.kicker}>{`${o.levelLabel} ${o.subjectLabel}`.toUpperCase()}</Text>
          <Text style={s.unit}>{c.unitLabel}</Text>
          <Text style={s.title}>{heading}</Text>
          <Text style={s.meta}>{`Time: ${c.minutes} minutes · Total marks: ${c.totalMarks}`}</Text>
          {o.branding?.schoolName ? <Text style={s.meta}>{o.branding.schoolName}</Text> : null}
        </View>
        {crest ? <PdfImage style={s.crest} src={crest} /> : null}
      </View>
      <View style={s.rule} />
    </View>
  );
}

function QuestionBlock({ q, s }: { q: Question; s: S }) {
  const single = q.parts.length === 1 && !q.stem;
  if (single) {
    const p = q.parts[0];
    return (
      <View wrap={p.answerLines > 30}>
        <View style={s.qRow} minPresenceAhead={80}>
          <Text style={s.qNum}>{q.number}</Text>
          <Text style={s.qBody}>{p.text}</Text>
          <Text style={s.marks}>{`[${p.marks}]`}</Text>
        </View>
        {Array.from({ length: p.answerLines }, (_, i) => (
          <View key={i} style={s.line} />
        ))}
      </View>
    );
  }
  return (
    <View>
      <View style={s.qRow} minPresenceAhead={120}>
        <Text style={s.qNum}>{q.number}</Text>
        <Text style={s.qBody}>{q.stem ?? ""}</Text>
      </View>
      {q.parts.map((p) => (
        <View key={p.label} wrap={p.answerLines > 30}>
          <View style={s.partRow} minPresenceAhead={60}>
            <Text style={s.partLabel}>{p.label}</Text>
            <Text style={s.qBody}>{p.text}</Text>
            <Text style={s.marks}>{`[${p.marks}]`}</Text>
          </View>
          {Array.from({ length: p.answerLines }, (_, i) => (
            <View key={i} style={s.line} />
          ))}
        </View>
      ))}
    </View>
  );
}

function PaperPages({ o, s }: { o: PdfOptions; s: S }) {
  const c = o.content;
  return (
    <>
      <Page size="A4" style={s.page}>
        <Cover o={o} s={s} heading={c.title} />
        <View style={s.box}>
          <Text style={s.boxHead}>Instructions to candidates</Text>
          {c.instructions.map((t, i) => (
            <Text key={i} style={s.bullet}>{`• ${t}`}</Text>
          ))}
        </View>
        <View style={{ marginTop: 18 }}>
          {c.caseStudies.map((cs, i) => (
            <View key={i} style={{ marginBottom: 14 }}>
              <Text style={s.csTitle}>{cs.title}</Text>
              {cs.body.map((p, j) => (
                <Text key={j} style={s.para}>{p}</Text>
              ))}
              {printTables(cs, o.enlarged ? 4 : 5).map((table, index) => (
                <View key={index}>
                  <Text style={s.caption}>{table.caption}</Text>
                  <View style={s.table}>
                    <View style={s.tr}>
                      {table.columns.map((h, k) => (
                        <Text key={k} style={s.th}>{h}</Text>
                      ))}
                    </View>
                    {table.rows.map((r, k) => (
                      <View key={k} wrap={false} style={s.tr}>
                        {r.map((cell, m) => (
                          <Text key={m} style={s.td}>{cell}</Text>
                        ))}
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
        </View>
        <Footer s={s} label={c.title} />
      </Page>
      <Page size="A4" style={s.page}>
        {c.questions.map((q) => (
          <QuestionBlock key={q.number} q={q} s={s} />
        ))}
        <Text style={{ marginTop: 24, textAlign: "center", fontSize: 10 }}>THIS IS THE END OF THE QUESTION PAPER</Text>
        <Footer s={s} label={c.title} />
      </Page>
    </>
  );
}

function MarkSchemePages({ o, s }: { o: PdfOptions; s: S }) {
  const c = o.content;
  return (
    <Page size="A4" style={s.page}>
      <Cover o={o} s={s} heading={`Mark scheme: ${c.title}`} />
      {c.questions.map((q) => (
        <View key={q.number} style={{ marginBottom: 12 }}>
          {q.markScheme.map((m) => (
            <View key={m.label} wrap={false}>
              <Text style={s.msHead}>{`${q.number}${q.parts.length > 1 ? ` ${m.label}` : ""}   [${m.marks}]   ${q.parts.find((p) => p.label === m.label)?.text ?? ""}`}</Text>
              {m.levels?.length ? (
                <View style={{ marginTop: 4 }}>
                  {m.levels.map((l) => (
                    <View key={l.level} style={s.level}>
                      <Text style={s.levelName}>{l.level}</Text>
                      <Text style={s.levelMarks}>{l.marks}</Text>
                      <Text style={s.levelDesc}>{l.descriptor}</Text>
                    </View>
                  ))}
                </View>
              ) : null}
              {m.guidance.map((g, i) => (
                <Text key={i} style={s.bullet}>{`• ${g}`}</Text>
              ))}
            </View>
          ))}
          {q.modelAnswer ? (
            <View style={s.model}>
              <Text style={s.boxHead}>Model answer</Text>
              <Text>{q.modelAnswer}</Text>
            </View>
          ) : null}
        </View>
      ))}
      <Text style={{ marginTop: 10 }}>{`Total: ${c.questions.reduce((a, q) => a + partTotal(q), 0)} marks`}</Text>
      <Footer s={s} label={`Mark scheme · ${c.title}`} />
    </Page>
  );
}

const SWAP: [RegExp, string][] = [
  [/\u2212/g, "-"],
  [/\u2264/g, "<="],
  [/\u2265/g, ">="],
  [/\u2192/g, "->"],
  [/[\u2713\u2714]/g, "Yes"],
  [/\u2009|\u202f/g, " "],
  [/[\u200b-\u200d\ufeff]/g, ""],
];

function clean<T>(v: T): T {
  return JSON.parse(
    JSON.stringify(v, (_, x) => (typeof x === "string" ? SWAP.reduce((acc, [re, to]) => acc.replace(re, to), x) : x)),
  ) as T;
}

export async function renderPdf(input: PdfOptions) {
  registerFonts();
  const o = { ...input, content: clean(input.content), branding: input.branding ? { ...input.branding, schoolName: input.branding.schoolName ? clean(input.branding.schoolName) : input.branding.schoolName } : input.branding };
  const s = makeStyles(o);
  const doc = (
    <Document title={o.content.title} author="Setwise" creator="Setwise" language="en-GB">
      {o.what !== "markscheme" ? <PaperPages o={o} s={s} /> : null}
      {o.what !== "paper" ? <MarkSchemePages o={o} s={s} /> : null}
    </Document>
  );
  return renderToBuffer(doc);
}
