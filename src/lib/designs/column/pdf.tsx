import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { Crest, Hold, Ruled, fit, plainLabel, shortPart, type DesignContext, type PrintPart } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Choices, Extras, spokenMarks, type Head, type PageLook } from "../page-parts";

const INK = "#161A2B";
const BLUE = "#1D3FBB";
const PALE = "#E9EDFB";
const GREY = "#59607A";
const LINE = "#9BA5C9";
const SIDE = 38;
const LEFT = 196;
const GUTTER = 22;
const ANSWER = SIDE + LEFT + GUTTER / 2;
const bold = { fontWeight: "bold" as const };

function Title({ q, k }: { q: Head; k: number }) {
  return (
    <View wrap={false} style={{ marginBottom: 7 }}>
      <Text style={{ ...bold, color: BLUE, fontSize: 38, lineHeight: 1 }}>{q.number}</Text>
      <Text style={{ ...bold, fontSize: 14 * k, lineHeight: 1.18, marginTop: 3 }}>{q.topic}</Text>
      <Text style={{ fontSize: 9.6 * k, lineHeight: 1.4, color: GREY }}>{spokenMarks(q.marks)}</Text>
    </View>
  );
}

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 20,
    marks: 52 * k,
    small: { fontSize: 10 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 4, marginBottom: 14, backgroundColor: "#FFFFFF" },
      caption: { ...bold, fontSize: 10.4 * k, marginBottom: 5 },
      headRow: { backgroundColor: PALE },
      headCell: { ...bold, color: BLUE, fontSize: 9.4 * k, lineHeight: 1.25, paddingVertical: 6, paddingHorizontal: 9 },
      row: { borderBottomWidth: 0.8, borderColor: LINE },
      cell: { fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 5.4, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.4 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: BLUE } },
    head: (q) => (
      <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 9, borderBottomWidth: 1.4, borderColor: BLUE, paddingBottom: 5 }}>
        <Text style={{ ...bold, color: BLUE, fontSize: 30, lineHeight: 0.95, marginRight: 11 }}>{q.number}</Text>
        <Text style={{ flex: 1, ...bold, fontSize: 14 * k, lineHeight: 1.18 }}>{q.topic}</Text>
        <Text style={{ fontSize: 9.6 * k, lineHeight: 1.4, color: GREY }}>{spokenMarks(q.marks)}</Text>
      </View>
    ),
    name: (label) => <Text style={{ ...bold, color: BLUE, fontSize: 10.6 * k, lineHeight: 1.36 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10 * k, lineHeight: 1.42 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.8, borderColor: LINE },
    denied: { color: "#B3261E" },
    model: { backgroundColor: PALE, paddingHorizontal: 14, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const tall = scheme ? 150 : 268;
  return (
    <View wrap={false} style={{ flexDirection: "row", marginTop: -40, marginBottom: scheme ? 22 : 26 }}>
      <View style={{ marginLeft: -SIDE, width: scheme ? 596 : ANSWER, flexShrink: 0, minHeight: tall, backgroundColor: BLUE, paddingLeft: SIDE, paddingRight: 20, paddingTop: 40, paddingBottom: 20, justifyContent: "space-between" }}>
        <View>
          <Text style={{ color: "#FFFFFF", fontSize: 10.8, lineHeight: 1.35 }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, color: "#FFFFFF", fontSize: fit(content.title, [[30, 28], [56, 23]], 18), lineHeight: 1.1, marginTop: 6, marginBottom: 9 }}>{content.title}</Text>
          <Text style={{ color: "#FFFFFF", fontSize: 10, lineHeight: 1.35 }}>{content.unitLabel}</Text>
        </View>
        <Text style={{ ...bold, color: "#FFFFFF", fontSize: 12.6, lineHeight: 1.35, marginTop: 14 }}>{scheme ? `${spokenMarks(content.totalMarks)}, ${content.minutes} minutes` : `${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
      </View>
      {scheme ? null : (
        <View style={{ flex: 1, paddingLeft: GUTTER / 2 + 10, paddingTop: 40 }}>
          {c.school || c.crest ? (
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 6 }}>
              {c.crest ? <View style={{ marginRight: 9 }}><Crest src={c.crest} size={30} /></View> : null}
              <Text style={{ flex: 1, fontSize: 10.4, lineHeight: 1.3 }}>{c.school ?? ""}</Text>
            </View>
          ) : null}
          {["Name", "Class", "Date"].map((label) => (
            <View key={label} style={{ height: 33, justifyContent: "flex-end", borderBottomWidth: 1.1, borderColor: INK }}><Text style={{ fontSize: 9.4, lineHeight: 1.3, color: GREY, marginBottom: 3 }}>{label}</Text></View>
          ))}
          <View style={{ marginTop: 20 }}><Lines of={content.instructions} size={10.8 * c.k} leading={1.45} /></View>
        </View>
      )}
    </View>
  );
}

const rows = (p: PrintPart, k: number) => {
  const across = 33 / k;
  const lines = p.ask.split("\n").reduce((sum, line) => sum + Math.max(1, Math.ceil(line.length / across)), 0);
  return Math.min(p.lines, Math.max(3, Math.ceil(((lines + 1.4) * 15.2 * k) / (25 * k))));
};

export const column = pageDesign({
  font: "Figtree", size: 10.8, leading: 1.41, ink: INK, left: SIDE, right: SIDE, top: 40, bottom: 60,
  rule: { color: LINE, weight: 0.8 },
  box: null,
  foot: { bottom: 28, look: { fontSize: 9, color: GREY }, strong: { ...bold, color: BLUE } },
  source: { ...bold, fontSize: 15 },
  sourceFrame: { backgroundColor: PALE, padding: 16, paddingBottom: 9 },
  look,
  opening,
  backdrop: (_, scheme) => (scheme ? null : <View fixed style={{ position: "absolute", left: ANSWER, top: 0, bottom: 52, borderLeftWidth: 1, borderColor: BLUE }} />),
  lead: (q, c, l) => (q.hasExtras ? (
    <View>
      <View style={{ backgroundColor: "#FFFFFF", paddingBottom: 2 }}>
        {l.head(q)}
        {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
        <Extras q={q} look={l} large={c.large} />
      </View>
    </View>
  ) : (
    <View style={{ width: LEFT }}>
      <Title q={q} k={c.k} />
      {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
    </View>
  )),
  part: (p, c, l) => (
      <Hold when={shortPart(p)}>
        <View style={{ flexDirection: "row" }}>
          <View style={{ width: LEFT }}>
            <View style={{ flexDirection: "row" }}>
              {p.label ? <View style={{ width: 16 * c.k }}>{l.name(plainLabel(p.label))}</View> : null}
              <View style={{ flex: 1 }}>
                <Text>{p.ask}</Text>
                <Text style={{ ...bold, fontSize: 10 * c.k, lineHeight: 1.5, color: BLUE }}>{spokenMarks(p.marks)}</Text>
              </View>
            </View>
          </View>
          <View style={{ flex: 1, marginLeft: GUTTER }}>
            {p.options.length ? <Choices p={p} letter={{ width: 18 * c.k, ...bold }} box={<View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.3, borderColor: BLUE, marginRight: 9 }} />} /> : null}
            <Ruled n={rows(p, c.k)} height={25 * c.k} color={LINE} weight={0.8} />
          </View>
        </View>
      </Hold>
  ),
  tail: (p, c) => {
    const left = p.lines - rows(p, c.k);
    return left > 0 ? <Ruled n={left} height={25 * c.k} color={LINE} weight={0.8} style={{ marginLeft: LEFT + GUTTER }} /> : null;
  },
  space: 20,
});
