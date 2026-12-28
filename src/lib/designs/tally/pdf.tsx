import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Flow, Gap, Hold, QuestionFlow, Ruled, clip, face, fit, plainLabel, printQuestion, shortPart, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";
import { Choices, Extras, Fields, PageFoot, SchemeParts, SourceTexts, spokenMarks, type Head, type PageLook } from "../page-parts";

const INK = "#22173A";
const LILAC = "#CDBDF5";
const PALE = "#F0EBFC";
const GREY = "#5F5674";
const LINE = "#A79EBB";
const SIDE = 46;
const LABEL = 30;
const COUNTED = 84;
const bold = { fontWeight: "bold" as const };

function Dots({ n, size, gap, fill = "#FFFFFF", end }: { n: number; size: number; gap: number; fill?: string; end?: boolean }) {
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: end ? "flex-end" : "flex-start" }}>
      {Array.from({ length: n }, (_, i) => <View key={i} style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.1, borderColor: INK, backgroundColor: fill, marginBottom: gap, ...(end ? { marginLeft: gap } : { marginRight: gap }) }} />)}
    </View>
  );
}

function Counted({ n, k, fill }: { n: number; k: number; fill?: string }) {
  const across = n > 20 ? 7 : 5;
  const size = n > 20 ? 8.4 : 12;
  const gap = n > 20 ? 3 : 3.4;
  return <View style={{ width: across * (size + gap) + 1, marginTop: 2 * k }}><Dots n={n} size={size} gap={gap} fill={fill} end /></View>;
}

function look(k: number): PageLook {
  return {
    label: LABEL,
    marks: COUNTED,
    small: { fontSize: 10.2 * k, lineHeight: 1.4 },
    strong: bold,
    table: {
      outer: { marginTop: 8, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.6 * k, marginBottom: 5 },
      frame: { borderWidth: 1.1, borderColor: INK, borderRadius: 8 },
      headRow: { backgroundColor: LILAC, borderTopLeftRadius: 7, borderTopRightRadius: 7 },
      headCell: { ...bold, fontSize: 9.4 * k, lineHeight: 1.25, paddingVertical: 6, paddingHorizontal: 9 },
      row: { borderTopWidth: 0.7, borderColor: LINE },
      cell: { fontSize: 10.2 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.6 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, borderRadius: 8, paddingVertical: 8 }, gutter: { color: GREY } },
    head: (q) => <Ball q={q} k={k} />,
    name: (label) => <Text style={{ fontSize: 10.8 * k, lineHeight: 1.32, ...bold }}>{label}</Text>,
    worth: (marks) => <Counted n={marks} k={k} />,
    credit: (marks) => (
      <View style={{ width: 24 * k, paddingTop: 3.2 * k, flexDirection: "row", flexWrap: "wrap" }}>
        {marks && marks <= 2 ? Array.from({ length: marks }, (_, i) => <View key={i} style={{ width: 7.4 * k, height: 7.4 * k, borderRadius: 3.7 * k, backgroundColor: INK, marginRight: 2.6 * k }} />) : marks ? <Text style={{ ...bold, fontSize: 10.2 * k, lineHeight: 1, marginTop: -1 }}>{marks}</Text> : null}
      </View>
    ),
    level: { borderTopWidth: 0.8, borderColor: INK },
    model: { backgroundColor: PALE, borderRadius: 10, paddingHorizontal: 15, paddingTop: 11, paddingBottom: 7 },
  };
}

function Ball({ q, k }: { q: Head; k: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
      <View style={{ width: 36, height: 36, borderRadius: 18, backgroundColor: INK, alignItems: "center", justifyContent: "center", marginRight: 11 }}>
        <Text style={{ ...bold, color: "#FFFFFF", fontSize: 18, lineHeight: 1 }}>{q.number}</Text>
      </View>
      <Text style={{ flex: 1, ...bold, fontSize: 15 * k, lineHeight: 1.2 }}>{q.topic}</Text>
      <Text style={{ width: 70 * k, textAlign: "right", fontSize: 10.2 * k, lineHeight: 1.3, color: GREY }}>{spokenMarks(q.marks)}</Text>
    </View>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const all = content.questions.map(printQuestion);
  const crowded = all.length > 8 || content.totalMarks > 80;
  const size = crowded ? 9 : 14;
  return (
    <>
      <View wrap={false} style={{ backgroundColor: LILAC, marginHorizontal: -SIDE, marginTop: -44, paddingHorizontal: SIDE, paddingTop: 40, paddingBottom: 26, marginBottom: scheme ? 22 : 18, width: A4.width + 1 }}>
        {c.school || c.crest ? (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
            {c.crest ? <View style={{ marginRight: 9 }}><Crest src={c.crest} size={32} /></View> : null}
            <Text style={{ flex: 1, fontSize: 10.6, lineHeight: 1.3 }}>{c.school ?? ""}</Text>
          </View>
        ) : null}
        <Text style={{ ...bold, fontSize: 11.6, lineHeight: 1.3 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ ...bold, fontSize: fit(content.title, [[24, 42], [48, 32], [80, 25]], 20), lineHeight: 1.08, letterSpacing: -0.6, marginTop: 5, marginBottom: 8 }}>{content.title}</Text>
        <Text style={{ fontSize: 10.8, lineHeight: 1.35 }}>{content.unitLabel}</Text>
        <Text style={{ ...bold, fontSize: 13, lineHeight: 1.35, marginTop: 8 }}>{`${spokenMarks(content.totalMarks)}, ${content.minutes} minutes`}</Text>
        {scheme ? null : (
          <View style={{ marginTop: 18 }}>
            {all.map((q) => (
              <View key={q.number} style={{ flexDirection: "row", alignItems: "flex-start", borderTopWidth: 1.1, borderColor: INK, paddingTop: crowded ? 4 : 7, paddingBottom: crowded ? 1.5 : 3.5 }}>
                <Text style={{ width: 24, ...bold, fontSize: crowded ? 9.4 : 12, lineHeight: 1.2 }}>{q.number}</Text>
                <Text style={{ width: 186, fontSize: crowded ? 9 : 10.6, lineHeight: 1.3, paddingRight: 8 }}>{clip(q.topic, crowded ? 40 : 70)}</Text>
                <View style={{ flex: 1 }}><Dots n={q.marks} size={size} gap={crowded ? 2.4 : 3.6} /></View>
              </View>
            ))}
          </View>
        )}
      </View>
      {scheme ? null : (
        <>
          <Fields line={{ borderBottomWidth: 1.1, borderColor: INK }} name={{ fontSize: 9.6, lineHeight: 1.3, marginBottom: 4, color: GREY }} height={30} />
          <View style={{ marginTop: 13 }}>{content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.42 }}>{t}</Text>)}</View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

const HELD = 3;

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text>{p.ask}</Text>
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 13, height: 13, borderRadius: 3.5, borderWidth: 1.1, borderColor: INK, marginRight: 10 }} />} />
        </View>
        <View style={{ width: COUNTED, alignItems: "flex-end" }}><Counted n={p.marks} k={k} /></View>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

const page = (k: number) => ({ fontFamily: face("Instrument"), fontSize: 11 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 44, paddingBottom: 62 });
const foot = { fontSize: 9, color: GREY };

export const tally: Design = {
  paper: (c) => {
    const l = look(c.k);
    return (
      <Page size="A4" style={page(c.k)}>
        <PageFoot label={c.content.title} left={SIDE} right={SIDE} bottom={29} look={foot} end="End of questions" />
        <Flow size={11 * c.k} lineHeight={1.42}>
          <Opening c={c} />
          <SourceTexts c={c} look={l} title={{ ...bold, fontSize: 15 * c.k, lineHeight: 1.2, marginBottom: 6 }} />
          <QuestionFlow c={c} space={17} after={12} lead={(q) => (
            <View>
              {l.head(q)}
              {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
              <Extras q={q} look={l} large={c.large} />
            </View>
          )} part={(p) => <Part p={p} k={c.k} />} tail={(p) => (p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24.5 * c.k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} /> : null)} />
        </Flow>
      </Page>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <PageFoot label={`Mark scheme: ${c.content.title}`} left={SIDE} right={SIDE} bottom={29} look={foot} />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Opening c={c} scheme />
        <SchemeParts c={c} look={look(c.k)} />
      </Flow>
    </Page>
  ),
};
