import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, clip, printQuestion, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { gridWords } from "../words";
import { AMBER, BOARD, creases, flaps, sign } from "./art";

export const INK = "#1B1C20";
export const GREY = "#5F626B";
export const LINE = "#A6A8B0";
export const PALE = "#F1F1F3";
const SIDE = 46;
const WIDE = 595.28 - SIDE * 2;
const bold = { fontWeight: "bold" as const };

const two = (n: number) => `${n}`.padStart(2, "0");

function Flaps({ text, w, h, ink, cells }: { text: string; w: number; h: number; ink: string; cells: number }) {
  const art = flaps(text, w, h, ink, cells);
  return (
    <View>
      <Picture art={art} family="WorkSans" heavy="ArchivoNarrow" />
      <View style={{ position: "absolute", left: 0, top: 0 }}><Picture art={creases(art, 1)} family="WorkSans" /></View>
    </View>
  );
}

const Row = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
    <View style={{ backgroundColor: BOARD, padding: 4, marginRight: 13 }}><Flaps text={two(q.number)} w={20} h={29} ink={AMBER} cells={2} /></View>
    <Text style={{ flex: 1, ...bold, fontSize: 14.6 * k, lineHeight: 1.18 }}>{q.topic}</Text>
    <Text style={{ width: 70 * k, textAlign: "right", fontSize: 10 * k, lineHeight: 1.3, color: GREY }}>{spokenMarks(q.marks)}</Text>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 25,
    marks: 56 * k,
    small: { fontSize: 10 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.4 * k, marginBottom: 5 },
      frame: { backgroundColor: BOARD, padding: 3 },
      headCell: { ...bold, color: AMBER, fontSize: 9.4 * k, lineHeight: 1.22, paddingVertical: 5.6, paddingHorizontal: 8 },
      row: { backgroundColor: "#FFFFFF", borderTopWidth: 1.4, borderColor: BOARD },
      cell: { fontSize: 10 * k, lineHeight: 1.22, paddingVertical: 5, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.4 * k, marginBottom: 4 }, frame: { backgroundColor: PALE, paddingVertical: 7 }, gutter: { color: GREY } },
    head: (q) => <Row q={q} k={k} />,
    name: (label) => <Text style={{ ...bold, fontSize: 10.8 * k, lineHeight: 1.32 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10 * k, lineHeight: 1.42 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.9, borderColor: LINE },
    denied: { color: "#B3261E" },
    model: { backgroundColor: PALE, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  const title = sign(gridWords(content.title), WIDE);
  const rows = Math.round((title.height / (WIDE / 16)) * 1);
  const all = content.questions.map(printQuestion);
  const crowded = all.length > 9;
  return (
    <>
      <View wrap={false} style={{ backgroundColor: BOARD, marginTop: -42, marginLeft: -SIDE, width: A4.width + 1, paddingHorizontal: SIDE, paddingTop: 34, paddingBottom: 22, marginBottom: scheme ? 24 : 15 }}>
        <View style={{ flexDirection: "row", marginBottom: 14 }}>
          <View style={{ flex: 1, paddingRight: 16 }}>
            <Text style={{ ...bold, color: AMBER, fontSize: 11.6, lineHeight: 1.35 }}>{subjectLine(c, scheme)}</Text>
            <Text style={{ color: "#FFFFFF", fontSize: 10.4, lineHeight: 1.4 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
          </View>
          {c.crest ? <View style={{ marginRight: 14, backgroundColor: "#FFFFFF", padding: 3 }}><Crest src={c.crest} size={34} /></View> : null}
          <Text style={{ ...bold, color: "#FFFFFF", fontSize: 12, lineHeight: 1.35, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
        </View>
        <Picture art={title} family="WorkSans" heavy="ArchivoNarrow" />
        {rows && !scheme ? (
          <View style={{ marginTop: 18 }}>
            {all.map((q) => (
              <View key={q.number} style={{ flexDirection: "row", alignItems: "center", borderTopWidth: 0.8, borderColor: "#4A4D55", paddingVertical: crowded ? 2 : 4.4 }}>
                <Flaps text={two(q.number)} w={crowded ? 10 : 13} h={crowded ? 14 : 18.4} ink={AMBER} cells={2} />
                <Text style={{ flex: 1, color: "#FFFFFF", fontSize: crowded ? 9.4 : 11.4, lineHeight: 1.25, marginLeft: 12 }}>{clip(q.topic, 62)}</Text>
                <Flaps text={two(q.marks)} w={crowded ? 10 : 13} h={crowded ? 14 : 18.4} ink="#FFFFFF" cells={2} />
                <Text style={{ width: 38, color: "#FFFFFF", fontSize: crowded ? 8.6 : 10, lineHeight: 1.25, textAlign: "right" }}>{q.marks === 1 ? "mark" : "marks"}</Text>
              </View>
            ))}
          </View>
        ) : null}
      </View>
      {scheme ? null : (
        <>
          <Fields line={{ borderBottomWidth: 1.2, borderColor: INK }} name={{ fontSize: 9.4, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={30} />
          <View style={{ marginTop: 13 }}><Lines of={content.instructions} size={10.6 * c.k} leading={1.44} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

export const flap = pageDesign({
  font: "WorkSans", size: 10.6, leading: 1.43, ink: INK, left: SIDE, right: SIDE, top: 42, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 13, height: 15, borderWidth: 1.2, borderColor: INK, marginRight: 10 }} />,
  foot: { bottom: 29, look: { fontSize: 9, color: GREY }, strong: { ...bold, color: INK } },
  source: { ...bold, fontSize: 14.6 },
  look,
  opening,
});
