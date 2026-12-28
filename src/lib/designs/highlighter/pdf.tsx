import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Flow, Gap, Hold, QuestionFlow, Ruled, face, fit, plainLabel, shortPart, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";
import { Choices, Extras, Fields, PageFoot, SchemeParts, SourceTexts, spokenMarks, type Head, type PageLook } from "../page-parts";
import { PENS, command, guide, type Pen } from "./ink";

const INK = "#111111";
const GREY = "#555555";
const LINE = "#9A9A9A";
const SIDE = 56;
const LABEL = 26;
const bold = { fontWeight: "bold" as const };

const Marked = ({ children, pen }: { children: string; pen: Pen }) => <Text style={{ ...bold, backgroundColor: PENS[pen] }}>{`\u00a0${children.replaceAll(" ", "\u00a0")}\u00a0`}</Text>;

function look(k: number): PageLook {
  return {
    label: LABEL,
    marks: 56 * k,
    small: { fontSize: 10.6 * k, lineHeight: 1.38 },
    strong: bold,
    table: {
      outer: { marginTop: 8, marginBottom: 12 },
      caption: { ...bold, fontSize: 11 * k, marginBottom: 5 },
      frame: { borderWidth: 0.9, borderColor: INK },
      headCell: { ...bold, fontSize: 10 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 8 },
      row: { borderTopWidth: 0.9, borderColor: INK },
      cell: { fontSize: 10.6 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 8 },
      divider: { borderLeftWidth: 0.9, borderColor: INK },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 11 * k, marginBottom: 4 }, frame: { borderWidth: 0.9, borderColor: INK, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Topic q={q} k={k} />,
    name: (label) => <Text style={{ fontSize: 10.6 * k, lineHeight: 1.38, ...bold }}>{label}</Text>,
    worth: (marks) => <Text style={{ fontSize: 10.6 * k, lineHeight: 1.38, ...bold }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.9, borderColor: LINE },
    denied: { backgroundColor: PENS.pink },
    model: { borderWidth: 0.9, borderColor: INK, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  };
}

function Topic({ q, k }: { q: Head; k: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-start", borderBottomWidth: 1.4, borderColor: INK, paddingBottom: 5, marginBottom: 11 }}>
      <Text style={{ ...bold, fontSize: 17 * k, lineHeight: 1.15, minWidth: LABEL, paddingRight: 8 }}>{q.number}</Text>
      <Text style={{ flex: 1, ...bold, fontSize: 17 * k, lineHeight: 1.15 }}>{q.topic}</Text>
      <Text style={{ width: 70 * k, textAlign: "right", fontSize: 10.6 * k, lineHeight: 1.4, marginTop: 3.6 * k }}>{spokenMarks(q.marks)}</Text>
    </View>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const rows = guide(content);
  return (
    <>
      {c.school || c.crest ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
          {c.crest ? <View style={{ marginRight: 9 }}><Crest src={c.crest} size={34} /></View> : null}
          <Text style={{ flex: 1, fontSize: 11, lineHeight: 1.3 }}>{c.school ?? ""}</Text>
        </View>
      ) : null}
      <Text style={{ fontSize: 12, lineHeight: 1.3, marginBottom: 8 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
      <Text style={{ ...bold, fontSize: fit(content.title, [[26, 41], [52, 32], [80, 25]], 20), lineHeight: 1.3, marginBottom: 9 }}><Text style={{ backgroundColor: PENS.yellow }}>{content.title}</Text></Text>
      <Text style={{ fontSize: 11.4, lineHeight: 1.35 }}>{content.unitLabel}</Text>
      <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.35 }}>{`${spokenMarks(content.totalMarks)}, ${content.minutes} minutes`}</Text>
      {scheme ? <Gap size={24} /> : (
        <>
          <View style={{ marginTop: 14 }}><Fields line={{ borderBottomWidth: 1, borderColor: INK }} name={{ fontSize: 10, lineHeight: 1.3, marginBottom: 4 }} height={32} /></View>
          <View style={{ marginTop: 15 }}>{content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11.4 * c.k, lineHeight: 1.4 }}>{t}</Text>)}</View>
          {rows.length ? (
            <View wrap={false} style={{ marginTop: 20 }}>
              <Text style={{ ...bold, fontSize: 12 * c.k, lineHeight: 1.3, marginBottom: 6 }}>What the highlighted words ask for</Text>
              {rows.map((r) => (
                <View key={r.hint} style={{ flexDirection: "row", borderTopWidth: 0.9, borderColor: LINE, paddingVertical: 5.5 }}>
                  <Text style={{ width: 170 * Math.min(c.k, 1.2), paddingRight: 10, fontSize: 11 * c.k, lineHeight: 1.45 }}>{r.words.map((w, i) => <Text key={w}>{i ? "  " : ""}<Marked pen={r.pen}>{w}</Marked></Text>)}</Text>
                  <Text style={{ flex: 1, fontSize: 11 * c.k, lineHeight: 1.45 }}>{r.hint}</Text>
                </View>
              ))}
            </View>
          ) : null}
          <Gap size={30} />
        </>
      )}
    </>
  );
}

const HELD = 3;

function Part({ p, k }: { p: PrintPart; k: number }) {
  const found = command(p.ask, p.marks, p.command);
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1, paddingRight: 8 }}>
          {found ? <Text style={{ marginLeft: found.before ? 0 : -3 }}>{found.before}<Marked pen={found.pen}>{found.word}</Marked>{found.after}</Text> : <Text>{p.ask}</Text>}
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 13, height: 13, borderWidth: 1, borderColor: INK, marginRight: 10 }} />} />
        </View>
        <Text style={{ width: 56 * k, textAlign: "right", fontSize: 10.6 * k, lineHeight: 1.5 }}>{spokenMarks(p.marks)}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={25 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

const page = (k: number) => ({ fontFamily: face("Atkinson"), fontSize: 11.4 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 52, paddingBottom: 66 });
const foot = { fontSize: 9.4, color: GREY };

export const highlighter: Design = {
  paper: (c) => {
    const l = look(c.k);
    return (
      <Page size="A4" style={page(c.k)}>
        <PageFoot label={c.content.title} left={SIDE} right={SIDE} bottom={32} look={foot} end="End of questions" total={false} strong={{ ...bold, color: INK }} />
        <Flow size={11.4 * c.k} lineHeight={1.4}>
          <Opening c={c} />
          <SourceTexts c={c} look={l} title={{ ...bold, fontSize: 17 * c.k, lineHeight: 1.2, marginBottom: 6 }} />
          <QuestionFlow c={c} space={18} after={14} lead={(q) => (
            <View>
              {l.head(q)}
              {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
              <Extras q={q} look={l} large={c.large} />
            </View>
          )} part={(p) => <Part p={p} k={c.k} />} tail={(p) => (p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={25 * c.k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} /> : null)} />
        </Flow>
      </Page>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <PageFoot label={`Mark scheme: ${c.content.title}`} left={SIDE} right={SIDE} bottom={32} look={foot} total={false} strong={{ ...bold, color: INK }} />
      <Flow size={11.4 * c.k} lineHeight={1.4}>
        <Opening c={c} scheme />
        <SchemeParts c={c} look={look(c.k)} />
      </Flow>
    </Page>
  ),
};
