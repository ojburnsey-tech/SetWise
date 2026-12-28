import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Flow, Gap, Hold, QuestionFlow, Ruled, face, fit, plainLabel, shortPart, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";
import { Choices, Extras, Fields, PageFoot, Picture, SchemeParts, SourceTexts, spokenMarks, type Head, type PageLook } from "../page-parts";
import { BLUSH, INK, JADE, tile, wall } from "./tiles";

const GREY = "#56607A";
const LINE = "#98A0B3";
const PALE = "#FCEEF1";
const SIDE = 49.6;
const LABEL = 26;
const bold = { fontWeight: "bold" as const };

function look(k: number): PageLook {
  return {
    label: LABEL,
    marks: 56 * k,
    small: { fontSize: 11 * k, lineHeight: 1.32 },
    strong: bold,
    table: {
      outer: { marginTop: 8, marginBottom: 12 },
      caption: { ...bold, fontSize: 11.4 * k, marginBottom: 5 },
      headRow: { backgroundColor: JADE },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 10.2 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 8 },
      row: { borderBottomWidth: 1, borderColor: JADE },
      cell: { fontSize: 11 * k, lineHeight: 1.2, paddingVertical: 4.6, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 11.4 * k, marginBottom: 4 }, frame: { backgroundColor: "#EEF1F6", paddingVertical: 7 }, gutter: { color: JADE } },
    head: (q) => <Tiled q={q} k={k} />,
    name: (label) => <Text style={{ fontSize: 11.8 * k, lineHeight: 1.22, ...bold }}>{label}</Text>,
    worth: (marks) => <Text style={{ fontSize: 11 * k, lineHeight: 1.32, ...bold }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 1, borderColor: LINE },
    denied: { color: "#A3304A" },
    model: { backgroundColor: PALE, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 7 },
  };
}

function Tiled({ q, k }: { q: Head; k: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 12 }}>
      <Picture art={tile(q.number, 44)} family="Jost" />
      <View style={{ width: 44, height: 44, backgroundColor: INK, alignItems: "center", justifyContent: "center", marginRight: 13 }}>
        <Text style={{ ...bold, color: "#FFFFFF", fontSize: 25, lineHeight: 1, marginTop: -5 }}>{q.number}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ ...bold, fontSize: 16 * k, lineHeight: 1.15 }}>{q.topic}</Text>
        <Text style={{ fontSize: 10.8 * k, lineHeight: 1.25, color: GREY }}>{spokenMarks(q.marks)}</Text>
      </View>
    </View>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  return (
    <>
      <View style={{ marginTop: -46, marginLeft: -SIDE, width: A4.width, marginBottom: 20 }}><Picture art={wall(content, 12, scheme ? 2 : 5, 49.7)} family="Jost" /></View>
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1 }}>
          <Text style={{ ...bold, fontSize: 12.4, lineHeight: 1.25, color: JADE }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, [[26, 40], [52, 30], [80, 24]], 20), lineHeight: 1.06, marginTop: 4, marginBottom: 7 }}>{content.title}</Text>
          <Text style={{ fontSize: 11.6, lineHeight: 1.3 }}>{content.unitLabel}</Text>
          {c.school ? <Text style={{ fontSize: 11.6, lineHeight: 1.3, ...bold }}>{c.school}</Text> : null}
        </View>
        <View style={{ width: 92, alignItems: "flex-end" }}>
          <Text style={{ ...bold, fontSize: 13, lineHeight: 1.3 }}>{spokenMarks(content.totalMarks)}</Text>
          <Text style={{ ...bold, fontSize: 13, lineHeight: 1.3 }}>{`${content.minutes} minutes`}</Text>
          {c.crest ? <View style={{ marginTop: 8 }}><Crest src={c.crest} size={40} /></View> : null}
        </View>
      </View>
      {scheme ? <Gap size={24} /> : (
        <>
          <View style={{ marginTop: 14 }}><Fields line={{ borderBottomWidth: 1.4, borderColor: INK }} name={{ fontSize: 10.4, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={32} /></View>
          <View style={{ marginTop: 14 }}>{content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11.8 * c.k, lineHeight: 1.36 }}>{t}</Text>)}</View>
          <Gap size={28} />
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
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 15, height: 15, borderTopRightRadius: 15, borderWidth: 1.3, borderColor: INK, marginRight: 9 }} />} />
        </View>
        <Text style={{ width: 56 * k, textAlign: "right", ...bold, fontSize: 11 * k, lineHeight: 1.46 }}>{spokenMarks(p.marks)}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.9} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

const page = (k: number) => ({ fontFamily: face("Jost"), fontSize: 11.8 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 46, paddingBottom: 62 });
const foot = { fontSize: 9.6, color: GREY };
const Strip = () => <View fixed style={{ position: "absolute", left: 0, bottom: 0, width: A4.width, height: 6, flexDirection: "row" }}>{[JADE, BLUSH, INK].map((fill) => <View key={fill} style={{ flex: 1, backgroundColor: fill }} />)}</View>;

export const mosaic: Design = {
  paper: (c) => {
    const l = look(c.k);
    return (
      <Page size="A4" style={page(c.k)}>
        <Strip />
        <PageFoot label={c.content.title} left={SIDE} right={SIDE} bottom={27} look={foot} end="End of questions" total={false} strong={{ ...bold, color: INK }} />
        <Flow size={11.8 * c.k} lineHeight={1.36}>
          <Opening c={c} />
          <SourceTexts c={c} look={l} title={{ ...bold, fontSize: 16 * c.k, lineHeight: 1.2, marginBottom: 6 }} />
          <QuestionFlow c={c} space={17} after={12} lead={(q) => (
            <View>
              {l.head(q)}
              {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
              <Extras q={q} look={l} large={c.large} />
            </View>
          )} part={(p) => <Part p={p} k={c.k} />} tail={(p) => (p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24.5 * c.k} color={LINE} weight={0.9} style={{ marginLeft: LABEL }} /> : null)} />
        </Flow>
      </Page>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Strip />
      <PageFoot label={`Mark scheme: ${c.content.title}`} left={SIDE} right={SIDE} bottom={27} look={foot} total={false} strong={{ ...bold, color: INK }} />
      <Flow size={11.8 * c.k} lineHeight={1.36}>
        <Opening c={c} scheme />
        <SchemeParts c={c} look={look(c.k)} />
      </Flow>
    </Page>
  ),
};
