import "server-only";
import path from "node:path";
import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import { Document, Font, Image as PdfImage, Page, StyleSheet, Text, View, renderToBuffer } from "@react-pdf/renderer";
import { FigureViews } from "@/lib/figures/print";
import { typesetPaper } from "@/lib/figures/typeset";
import type { Exhibits, Listing, PaperContent, Question, QuestionPart } from "@/lib/papers/types";
import { spaceHeight, takeSpace, withSpaces } from "@/lib/papers/space";
import { plainWords } from "@/lib/papers/wording";
import { NOT_OFFICIAL, codeLines, hasExtras, listingTitle, partTotal, printTables } from "@/lib/papers/types";
import type { TemplateStyle } from "@/lib/templates";
import { DESIGN_PAGES } from "@/lib/designs/pages";
import { Gap, bulk, NeedsRoom, NewPage, holdsLead, leadRoom, narrowEnough, printQuestion } from "@/lib/designs/kit";
import { designContext } from "@/lib/designs/context";
import { registerDesignFonts } from "@/lib/designs/fonts";
import { arrange } from "./arrange";

let registered = false;

export function registerFonts() {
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
  Font.register({
    family: "Symbols",
    fonts: [
      { src: path.join(dir, "DejaVuSans.ttf"), fontWeight: "normal" },
      { src: path.join(dir, "DejaVuSans-Bold.ttf"), fontWeight: "bold" },
    ],
  });
  Font.register({ family: "Code", src: path.join(dir, "DejaVuSansMono.ttf") });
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
  const stack = (family: string) => [family, "Symbols"];
  const body = o.style.bodyFont;
  const head = o.style.headingWeight === "bold" ? boldFamily(o.style.headingFont) : o.style.headingFont;
  const headWeight = o.style.headingWeight === "bold" && !["Helvetica", "Times-Roman"].includes(o.style.headingFont) ? "bold" : "normal";
  const bodyBold = boldFamily(body);
  const bodyBoldWeight = ["Helvetica", "Times-Roman"].includes(body) ? "normal" : "bold";
  return StyleSheet.create({
    page: { paddingTop: 48, paddingBottom: 56, paddingHorizontal: 54, fontFamily: stack(body), fontSize: 11 * s, color: "#111111" },
    flow: { fontSize: 11 * s, lineHeight: 1.45 },
    kicker: { fontSize: 9 * s, letterSpacing: 0.6, color: o.style.accent },
    title: { fontFamily: stack(head), fontWeight: headWeight, fontSize: 20 * s, lineHeight: 1.2, marginTop: 4, color: o.style.accent },
    unit: { fontFamily: stack(head), fontWeight: headWeight, fontSize: 13 * s, marginTop: 2 },
    meta: { fontSize: 10 * s, marginTop: 6 },
    rule: { height: 1.5, backgroundColor: "#111111", marginVertical: 12 },
    box: { borderWidth: 1, borderColor: "#111111", padding: 10, marginTop: 10 },
    boxHead: { fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight, marginBottom: 4 },
    bullet: { marginBottom: 2 },
    csTitle: { fontFamily: stack(head), fontWeight: headWeight, fontSize: 13 * s, marginBottom: 6, color: o.style.accent },
    para: { marginBottom: 7 },
    table: { borderTopWidth: 1, borderLeftWidth: 1, borderColor: "#111111", marginTop: 6, marginBottom: 10 },
    tr: { flexDirection: "row" },
    td: { flex: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#111111", padding: 4, fontSize: 10 * s },
    th: { flex: 1, borderRightWidth: 1, borderBottomWidth: 1, borderColor: "#111111", padding: 4, fontSize: 10 * s, fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight },
    caption: { fontSize: 10 * s, fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight },
    qRow: { flexDirection: "row", marginTop: 12 },
    qNum: { width: 22, fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight },
    qBody: { flex: 1 },
    marks: { width: 34, textAlign: "right", fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight },
    partRow: { flexDirection: "row", marginTop: 6, paddingLeft: 22 },
    partLabel: { width: 24 },
    line: { borderBottomWidth: 0.6, borderBottomColor: "#777777", borderBottomStyle: "dotted", height: 22 * s, marginLeft: 46 },
    footer: { position: "absolute", bottom: 26, left: 54, right: 54, flexDirection: "row", justifyContent: "space-between", fontSize: 8 * s, color: "#555555" },
    crest: { width: 44, height: 44, objectFit: "contain" },
    headerRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-start" },
    msHead: { fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight, marginTop: 10 },
    level: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#999999", paddingVertical: 3 },
    levelName: { width: 60, fontFamily: stack(bodyBold), fontWeight: bodyBoldWeight, fontSize: 10 * s },
    levelMarks: { width: 50, fontSize: 10 * s },
    levelDesc: { flex: 1, fontSize: 10 * s },
    listing: { borderWidth: 0.6, borderColor: "#999999", padding: 6, marginTop: 4, marginBottom: 8 },
    code: { fontFamily: "Code", fontSize: 8.5 * s, lineHeight: 1.35 },
    model: { marginTop: 6, padding: 8, backgroundColor: "#F3F4F6", fontSize: 10 * s },
  });
}

type S = ReturnType<typeof makeStyles>;

function Footer({ s, label }: { s: S; label: string }) {
  return (
    <View style={s.footer} fixed>
      <Text style={{ flex: 1, paddingRight: 16 }}>{`${label} · ${NOT_OFFICIAL}`}</Text>
      <Text style={{ width: s.footer.fontSize * 9, textAlign: "right" }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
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

function staysTogether({ columns, rows }: { columns: string[]; rows: string[][] }) {
  const room = 70 / columns.length;
  return [columns, ...rows].reduce((lines, row) => lines + Math.max(...row.map((cell) => Math.ceil(cell.length / room))), 0) <= 18;
}

function Tables({ of, s, columns }: { of: Exhibits; s: S; columns: number }) {
  const limit = columns >= 5 && narrowEnough(of, 74) ? 8 : columns;
  const tables = printTables(of, limit).map((table, index) => (
    <View key={index} wrap={!staysTogether(table)}>
      <NeedsRoom height={90} />
      {table.caption ? <Text style={s.caption}>{table.caption}</Text> : null}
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
  ));
  return (
    <>
      {tables}
      <FigureViews of={of} caption={s.caption} size={Number(s.td.fontSize)} />
    </>
  );
}

function Listings({ of, s }: { of?: Listing[]; s: S }) {
  return (of ?? []).map((listing, index) => (
    <View key={index} wrap={codeLines(listing).length > 30} style={{ marginTop: 6 }}>
      <Text style={s.caption} minPresenceAhead={40}>{listingTitle(listing)}</Text>
      <View style={s.listing}>
        {codeLines(listing).map((line, k) => (
          <Text key={k} style={s.code}>{line}</Text>
        ))}
      </View>
    </View>
  ));
}

function AnswerLines({ from, to, s }: { from: number; to: number; s: S }) {
  return Array.from({ length: Math.max(0, to - from) }, (_, i) => <View key={i} style={s.line} />);
}

const shortPart = (p: QuestionPart) => {
  const { text, placed } = takeSpace(p.text);
  return bulk(text) <= 1100 && (!placed || bulk(text) / 85 + spaceHeight(placed.space, placed.lines) / 16 < 28);
};

const opening = (p: QuestionPart) => Math.min(2, p.answerLines);

function Asked({ p, s, row }: { p: QuestionPart; s: S; row: ReactNode }) {
  return (
    <View wrap={!shortPart(p)}>
      {row}
      <AnswerLines from={0} to={opening(p)} s={s} />
    </View>
  );
}

function QuestionBlock({ q, s, columns }: { q: Question; s: S; columns: number }) {
  const extras = hasExtras(q);
  const single = q.parts.length === 1 && !q.stem && !extras;
  if (single) {
    const p = q.parts[0];
    return (
      <>
        <Asked p={p} s={s} row={
          <View style={s.qRow}>
            <Text style={s.qNum}>{q.number}</Text>
            <Text style={s.qBody}>{p.text}</Text>
            <Text style={s.marks}>{`[${p.marks}]`}</Text>
          </View>
        } />
        <AnswerLines from={opening(p)} to={p.answerLines} s={s} />
      </>
    );
  }
  const lead = printQuestion(q);
  const led = Boolean(q.stem || extras);
  const held = !led || holdsLead(lead);
  const joined = led && held && bulk(q.parts[0].text) < 400 && shortPart(q.parts[0]);
  const asked = (p: QuestionPart, i: number) => (
    <Asked p={p} s={s} row={
      <View style={i || led ? s.partRow : s.qRow}>
        {i || led ? null : <Text style={s.qNum}>{q.number}</Text>}
        <Text style={s.partLabel}>{p.label}</Text>
        <Text style={s.qBody}>{p.text}</Text>
        <Text style={s.marks}>{`[${p.marks}]`}</Text>
      </View>
    } />
  );
  return (
    <View>
      {held ? null : <NeedsRoom height={leadRoom(lead, 120)} />}
      {led ? (
        <View wrap={!held}>
          <View style={s.qRow} minPresenceAhead={120}>
            <Text style={s.qNum}>{q.number}</Text>
            <Text style={s.qBody}>{q.stem ?? ""}</Text>
          </View>
          {extras ? (
            <View style={{ paddingLeft: 22, marginTop: 6 }}>
              <Tables of={q} s={s} columns={columns} />
              <Listings of={q.listings} s={s} />
            </View>
          ) : null}
          {joined ? asked(q.parts[0], 0) : null}
        </View>
      ) : null}
      {q.parts.map((p, i) => (
        <Fragment key={p.label}>
          {joined && !i ? null : asked(p, i)}
          <AnswerLines from={opening(p)} to={p.answerLines} s={s} />
        </Fragment>
      ))}
    </View>
  );
}

function PaperPages({ o, s }: { o: PdfOptions; s: S }) {
  const c = withSpaces(o.content);
  const columns = o.enlarged ? 4 : 5;
  const apart = c.caseStudies.length > 0 && !c.fit;
  const questions = (
    <>
      {c.questions.map((q) => (
        <Fragment key={q.number}>
          {q.newPage ? <NewPage /> : null}
          <QuestionBlock q={q} s={s} columns={columns} />
        </Fragment>
      ))}
      <Text style={{ marginTop: 24, textAlign: "center", fontSize: 10 }}>THIS IS THE END OF THE QUESTION PAPER</Text>
    </>
  );
  return (
    <>
      <Page size="A4" style={s.page}>
        <View style={s.flow}>
        <Cover o={o} s={s} heading={c.title} />
        <View style={s.box}>
          <Text style={s.boxHead}>Instructions to candidates</Text>
          {c.instructions.map((t, i) => (
            <Text key={i} style={s.bullet}>{`• ${t}`}</Text>
          ))}
        </View>
        <View style={{ marginTop: 18 }}>
          {c.caseStudies.map((cs, i) => (
            <View key={i} style={{ marginBottom: i < c.caseStudies.length - 1 || !apart ? 14 : -10 }}>
              <View wrap={bulk(cs.body[0] ?? "") > 900}>
                <Text style={s.csTitle}>{cs.title}</Text>
                {cs.body.slice(0, 1).map((p) => <Text key={p} style={s.para}>{p}</Text>)}
              </View>
              {cs.body.slice(1).map((p, j) => (
                <Text key={j} style={s.para}>{p}</Text>
              ))}
              <Tables of={cs} s={s} columns={columns} />
            </View>
          ))}
        </View>
        {apart ? null : questions}
        </View>
        <Footer s={s} label={c.title} />
      </Page>
      {apart ? (
        <Page size="A4" style={s.page}>
          <View style={s.flow}>{questions}</View>
          <Footer s={s} label={c.title} />
        </Page>
      ) : null}
    </>
  );
}

function MarkSchemePages({ o, s }: { o: PdfOptions; s: S }) {
  const c = o.content;
  return (
    <Page size="A4" style={s.page}>
      <View style={s.flow}>
      <Cover o={o} s={s} heading={`Mark scheme: ${c.title}`} />
      {c.questions.map((q) => (
        <Fragment key={q.number}>
          {q.markScheme.map((m) => (
            <Fragment key={m.label}>
              <NeedsRoom height={110} />
              <Text style={s.msHead}>{`${q.number}${q.parts.length > 1 ? ` ${m.label}` : ""}   [${m.marks}]   ${plainWords(q.parts.find((p) => p.label === m.label)?.text ?? "")}`}</Text>
              {m.levels?.length ? (
                <View style={{ marginTop: 4 }}>
                  {m.levels.map((l) => (
                    <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={s.level}>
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
              <Listings of={m.listings} s={s} />
            </Fragment>
          ))}
          {q.modelAnswer ? (
            <View style={s.model} wrap={bulk(q.modelAnswer) > 1600}>
              <Text style={s.boxHead}>Model answer</Text>
              <Text>{q.modelAnswer}</Text>
            </View>
          ) : null}
          <Gap size={12} />
        </Fragment>
      ))}
      <Text style={{ marginTop: 10 }}>{`Total: ${c.questions.reduce((a, q) => a + partTotal(q), 0)} marks`}</Text>
      </View>
      <Footer s={s} label={`Mark scheme · ${c.title}`} />
    </Page>
  );
}

const SWAP: [RegExp, string][] = [
  [/\u2009|\u202f/g, " "],
  [/[\u200b-\u200d\ufeff]/g, ""],
];

function clean<T>(v: T): T {
  return JSON.parse(
    JSON.stringify(v, (_, x) => (typeof x === "string" ? SWAP.reduce((acc, [re, to]) => acc.replace(re, to), x) : x)),
  ) as T;
}

function marked(node: ReactNode): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return child;
    if (typeof child.type === "function") return marked((child.type as (props: object) => ReactNode)(child.props));
    if ((child.type as unknown) === Fragment) return marked(child.props.children);
    return cloneElement(child, undefined, child.props.children, <Text key="mark" fixed style={{ position: "absolute", left: 0, right: 0, bottom: 11, textAlign: "center", fontSize: 7, lineHeight: 1, color: "#4A4F58" }}>{NOT_OFFICIAL}</Text>);
  });
}

export async function renderPdf(input: PdfOptions) {
  registerFonts();
  const o = { ...input, content: typesetPaper(clean(input.content)), branding: input.branding ? { ...input.branding, schoolName: input.branding.schoolName ? clean(input.branding.schoolName) : input.branding.schoolName } : input.branding };
  const design = o.style.design ? DESIGN_PAGES[o.style.design] : undefined;
  if (design) {
    registerDesignFonts();
    const context = designContext(o);
    return renderToBuffer(
      <Document title={o.content.title} author="Setwise" creator="Setwise" language="en-GB">
        {o.what !== "markscheme" ? marked(arrange(design.paper(context), o.content)) : null}
        {o.what !== "paper" ? marked(design.scheme(context)) : null}
      </Document>,
    );
  }
  const s = makeStyles(o);
  const strong = { fontFamily: s.boxHead.fontFamily, fontWeight: s.boxHead.fontWeight };
  const doc = (
    <Document title={o.content.title} author="Setwise" creator="Setwise" language="en-GB">
      {o.what !== "markscheme" ? arrange(<PaperPages o={o} s={s} />, o.content, strong) : null}
      {o.what !== "paper" ? <MarkSchemePages o={o} s={s} /> : null}
    </Document>
  );
  return renderToBuffer(doc);
}
