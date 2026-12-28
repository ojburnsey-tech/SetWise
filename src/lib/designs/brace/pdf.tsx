import { Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Flow, Gap, Hold, bulk, QuestionFlow, face, fit, markWord, plainLabel, shortPart, type Design, type DesignContext, type PrintPart, type PrintQuestion } from "../kit";
import { Choices, Extras, Fields, PageFoot, SchemeParts, SourceTexts, spokenMarks, type Head, type PageLook } from "../page-parts";

const INK = "#1C1A17";
const BRONZE = "#8F6200";
const GREY = "#625C53";
const LINE = "#9C958A";
const PALE = "#F3EFE6";
const LEFT = 58;
const RIGHT = 46;
const LABEL = 24;
const ARM = 12;
const WORTH = 46;
const STROKE = 1.3;
const bold = { fontWeight: "bold" as const };

type Side = "left" | "right";

function Bend({ side, piece, height }: { side: Side; piece: "top" | "point" | "bottom"; height: number }) {
  const x = (value: number) => (side === "right" ? value : ARM - value);
  const h = height;
  const d = {
    top: `M${x(0)} .8 C${x(4.6)} .8 ${x(6)} ${h * 0.35} ${x(6)} ${h}`,
    point: `M${x(6)} 0 C${x(6)} ${h * 0.34} ${x(7.4)} ${h / 2} ${x(ARM)} ${h / 2} C${x(7.4)} ${h / 2} ${x(6)} ${h * 0.66} ${x(6)} ${h}`,
    bottom: `M${x(6)} 0 C${x(6)} ${h * 0.65} ${x(4.6)} ${h - 0.8} ${x(0)} ${h - 0.8}`,
  }[piece];
  return <Svg width={ARM} height={h}><Path d={d} stroke={BRONZE} strokeWidth={STROKE} fill="none" /></Svg>;
}

const stem = (grow?: number, height?: number) => <View style={{ marginLeft: 6 - STROKE / 2, width: STROKE, backgroundColor: BRONZE, flexGrow: grow, height }} />;

function Brace({ side, open, curl = 11 }: { side: Side; open?: boolean; curl?: number }) {
  return (
    <View style={{ width: ARM, alignSelf: "stretch" }}>
      <Bend side={side} piece="top" height={curl} />
      {stem(1)}
      <Bend side={side} piece="point" height={curl * 1.7} />
      {stem(1)}
      {open ? stem(undefined, curl) : <Bend side={side} piece="bottom" height={curl} />}
    </View>
  );
}

function look(k: number): PageLook {
  return {
    label: LABEL,
    marks: WORTH * k,
    small: { fontSize: 10.4 * k, lineHeight: 1.38 },
    strong: bold,
    table: {
      outer: { marginTop: 8, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.6 * k, marginBottom: 4 },
      frame: { borderTopWidth: 1.2, borderBottomWidth: 1.2, borderColor: INK },
      headRow: { borderBottomWidth: 0.7, borderColor: INK },
      headCell: { ...bold, fontSize: 9.8 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 6 },
      cell: { fontSize: 10.4 * k, lineHeight: 1.2, paddingVertical: 4.4, paddingHorizontal: 6 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.6 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: BRONZE } },
    head: (q) => <Title q={q} k={k} />,
    name: (label) => <Text style={{ fontSize: 10.8 * k, lineHeight: 1.33, ...bold, color: BRONZE }}>{label}</Text>,
    worth: (marks) => <Text style={{ fontSize: 10.4 * k, lineHeight: 1.38, ...bold }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.7, borderColor: LINE },
    denied: { color: BRONZE },
    model: { backgroundColor: PALE, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 7 },
  };
}

function Title({ q, k, text }: { q: Head; k: number; text?: string }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", marginBottom: 12, marginLeft: -8 }}>
      <View style={{ minWidth: 24, justifyContent: "center", alignItems: "center", marginRight: 3 }}>
        <Text style={{ ...bold, fontSize: 26, lineHeight: 1, marginTop: -8, color: BRONZE }}>{q.number}</Text>
      </View>
      <Brace side="left" curl={9} />
      <View style={{ flex: 1, paddingLeft: 7, paddingVertical: 3 }}>
        <Text style={{ ...bold, fontSize: 15 * k, lineHeight: 1.2 }}>{q.topic}</Text>
        <Text style={{ fontSize: 9.8 * k, lineHeight: 1.35, color: GREY }}>{spokenMarks(q.marks)}</Text>
        {text ? <Text style={{ marginTop: 4 }}>{text}</Text> : null}
      </View>
    </View>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const size = fit(content.title, [[30, 34], [60, 27]], 21);
  return (
    <>
      {c.school || c.crest ? (
        <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 20 }}>
          {c.crest ? <View style={{ marginRight: 9 }}><Crest src={c.crest} size={34} /></View> : null}
          <Text style={{ flex: 1, fontSize: 11, lineHeight: 1.3 }}>{c.school ?? ""}</Text>
        </View>
      ) : null}
      <View wrap={false} style={{ flexDirection: "row", marginBottom: scheme ? 22 : 26 }}>
        <View style={{ flex: 1, paddingVertical: 12, paddingRight: 14 }}>
          <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.3, color: BRONZE }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
          <Text style={{ ...bold, fontSize: size, lineHeight: 1.12, marginTop: 6, marginBottom: 8 }}>{content.title}</Text>
          <Text style={{ fontSize: 11, lineHeight: 1.35 }}>{content.unitLabel}</Text>
        </View>
        <Brace side="right" curl={18} />
        <View style={{ width: 116, paddingLeft: 13, justifyContent: "center" }}>
          <Text style={{ ...bold, fontSize: 20, lineHeight: 1.2 }}>{spokenMarks(content.totalMarks)}</Text>
          <Text style={{ fontSize: 13, lineHeight: 1.3 }}>{`${content.minutes} minutes`}</Text>
        </View>
      </View>
      {scheme ? null : (
        <>
          <Fields line={{ borderTopWidth: 0 }} name={{ borderTopWidth: 0.9, borderColor: INK, paddingTop: 3, fontSize: 9.6, lineHeight: 1.3, color: GREY }} height={38} />
          <View style={{ marginTop: 16 }}>{content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.42 }}>{t}</Text>)}</View>
          <Gap size={28} />
        </>
      )}
    </>
  );
}

const HELD = 4;

function AnswerLine({ height, last }: { height: number; last?: boolean }) {
  return (
    <View style={{ flexDirection: "row", marginLeft: LABEL, height }}>
      <View style={{ flex: 1, borderBottomWidth: 0.8, borderColor: LINE, marginRight: 10 }} />
      <View style={{ width: ARM }}>
        {last ? <>{stem(1)}<Bend side="right" piece="bottom" height={11} /></> : stem(1)}
      </View>
    </View>
  );
}

function Part({ p, k }: { p: PrintPart; k: number }) {
  const worth = WORTH * k;
  const height = 24.5 * k;
  const held = p.lines <= HELD + 1 ? p.lines : HELD;
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold, color: BRONZE }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1, marginRight: 10 }}>
          <Text>{p.ask}</Text>
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 12, height: 12, borderWidth: 1, borderColor: INK, marginRight: 10 }} />} />
          {Array.from({ length: held }, (_, i) => <View key={i} style={{ height, borderBottomWidth: 0.8, borderColor: LINE }} />)}
        </View>
        <Brace side="right" open={p.lines > held} />
        <View style={{ width: worth, justifyContent: "center", paddingLeft: 6 }}>
          <Text style={{ ...bold, fontSize: 15 * k, lineHeight: 1 }}>{p.marks}</Text>
          <Text style={{ fontSize: 9.2 * k, lineHeight: 1.1, color: GREY }}>{markWord(p.marks)}</Text>
        </View>
      </View>
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  if (p.lines <= HELD + 1) return null;
  const rest = p.lines - HELD;
  const rows = Array.from({ length: rest }, (_, i) => <AnswerLine key={i} height={24.5 * k} last={i === rest - 1} />);
  return (
    <View style={{ marginRight: WORTH * k }}>
      {rows.slice(0, -2)}
      <View wrap={false}>{rows.slice(-2)}</View>
    </View>
  );
}

const page = (k: number) => ({ fontFamily: face("SourceSerif"), fontSize: 11.2 * k, color: INK, paddingLeft: LEFT, paddingRight: RIGHT, paddingTop: 48, paddingBottom: 64 });
const foot = { fontSize: 9, color: GREY };

export const brace: Design = {
  paper: (c) => {
    const l = look(c.k);
    return (
      <Page size="A4" style={page(c.k)}>
        <PageFoot label={c.content.title} left={LEFT} right={RIGHT} bottom={30} look={foot} end="End of questions" />
        <Flow size={11.2 * c.k} lineHeight={1.4}>
          <Opening c={c} />
          <SourceTexts c={c} look={l} title={{ ...bold, fontSize: 16 * c.k, lineHeight: 1.2, marginBottom: 6 }} />
          <QuestionFlow c={c} space={18} after={14} lead={(q: PrintQuestion) => (
            <View>
              <Title q={q} k={c.k} text={q.stem && bulk(q.stem) < 700 ? q.stem : undefined} />
              {q.stem && q.stem.length >= 700 ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
              <Extras q={q} look={l} large={c.large} />
            </View>
          )} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
        </Flow>
      </Page>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <PageFoot label={`Mark scheme: ${c.content.title}`} left={LEFT} right={RIGHT} bottom={30} look={foot} />
      <Flow size={11.2 * c.k} lineHeight={1.4}>
        <Opening c={c} scheme />
        <SchemeParts c={c} look={look(c.k)} />
      </Flow>
    </Page>
  ),
};
