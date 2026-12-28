import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { THREADS, tartan as woven } from "./art";

export const INK = "#1D1B22";
export const RED = "#B3202A";
export const GREY = "#605B66";
export const LINE = "#A7A1A6";
export const WOOL = "#F4EBD8";
const SIDE = 50;
const WIDE = A4.width - SIDE * 2;
const bold = { fontWeight: "bold" as const };

export const threadFor = (number: number) => THREADS[(number - 1) % THREADS.length];

function Selvedge({ q, c }: { q: Head; c: DesignContext }) {
  return (
    <View wrap={false} style={{ marginBottom: 11 }}>
      <Picture art={woven(outlineOf(c.content), WIDE, 11, 190, 1.1)} family="Zilla" />
      <View style={{ flexDirection: "row", alignItems: "center", marginTop: 8 }}>
        <Text style={{ ...bold, color: threadFor(q.number), fontSize: 34, lineHeight: 0.95, marginRight: 13, marginTop: -9 }}>{q.number}</Text>
        <Text style={{ flex: 1, ...bold, fontSize: 16 * c.k, lineHeight: 1.16 }}>{q.topic}</Text>
        <Text style={{ width: 70 * c.k, textAlign: "right", fontSize: 11 * c.k, lineHeight: 1.3, color: GREY }}>{spokenMarks(q.marks)}</Text>
      </View>
    </View>
  );
}

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 25,
    marks: 58 * k,
    small: { fontSize: 11 * k, lineHeight: 1.36 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 11.4 * k, marginBottom: 5 },
      headRow: { backgroundColor: THREADS[2] },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 10.4 * k, lineHeight: 1.2, paddingVertical: 5.6, paddingHorizontal: 9 },
      row: { backgroundColor: "#FFFFFF" },
      altRow: { backgroundColor: WOOL },
      lastRow: { borderBottomWidth: 1.4, borderColor: THREADS[2] },
      cell: { fontSize: 11 * k, lineHeight: 1.2, paddingVertical: 5, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 11.4 * k, marginBottom: 4 }, frame: { backgroundColor: WOOL, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Selvedge q={q} c={c} />,
    name: (label) => <Text style={{ ...bold, fontSize: 11.8 * k, lineHeight: 1.28 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 11 * k, lineHeight: 1.36 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.9, borderColor: LINE },
    denied: { color: RED },
    model: { backgroundColor: WOOL, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const tall = scheme ? 74 : 226;
  return (
    <>
      <View style={{ marginTop: -46, marginLeft: -SIDE, width: A4.width, marginBottom: 18 }}><Picture art={woven(outlineOf(content), A4.width, tall, 210, 1.5)} family="Zilla" /></View>
      <View style={{ flexDirection: "row" }}>
        <View style={{ flex: 1, paddingRight: 16 }}>
          <Text style={{ ...bold, fontSize: 12, lineHeight: 1.3, color: RED }}>{subjectLine(c, scheme)}</Text>
          <Text style={{ ...bold, fontSize: fit(content.title, [[28, 35], [54, 28]], 21), lineHeight: 1.05, marginTop: 3, marginBottom: 6 }}>{content.title}</Text>
          <Text style={{ fontSize: 11.4, lineHeight: 1.35 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
        </View>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={42} /></View> : null}
        <View style={{ borderLeftWidth: 1.4, borderColor: INK, paddingLeft: 12, alignSelf: "flex-start" }}>
          <Text style={{ ...bold, fontSize: 25, lineHeight: 1 }}>{content.totalMarks}</Text>
          <Text style={{ fontSize: 11, lineHeight: 1.3 }}>marks</Text>
          <Text style={{ fontSize: 11, lineHeight: 1.3 }}>{`${content.minutes} minutes`}</Text>
        </View>
      </View>
      {scheme ? <Gap size={20} /> : (
        <>
          <View style={{ marginTop: 6 }}><Fields line={{ borderBottomWidth: 1.2, borderColor: INK }} name={{ fontSize: 10.2, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={32} /></View>
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={11.6 * c.k} /></View>
          <Gap size={25} />
        </>
      )}
    </>
  );
}

export const tartan = pageDesign({
  font: "Zilla", size: 11.8, leading: 1.37, ink: INK, left: SIDE, right: SIDE, top: 46, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 13, height: 13, borderWidth: 1.2, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9.6, color: GREY }, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 16 },
  look,
  opening,
});
