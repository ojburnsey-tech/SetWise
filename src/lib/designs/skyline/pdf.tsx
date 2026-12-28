import { View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Gap, fit, outlineOf, type DesignContext } from "../kit";
import { Lines, pageDesign, subjectLine } from "../page-design";
import { Fields, Picture, spokenMarks, type Head, type PageLook } from "../page-parts";
import { NIGHT, SUNSET, skyline as city, tower } from "./art";

export const GREY = "#655E78";
export const LINE = "#A9A2BA";
export const GLOW = "#FFF1E3";
const SIDE = 48;
const bold = { fontWeight: "bold" as const };

const Street = ({ q, k }: { q: Head; k: number }) => (
  <View wrap={false} style={{ flexDirection: "row", alignItems: "flex-end", borderBottomWidth: 2.4, borderColor: NIGHT, marginBottom: 11 }}>
    <Picture art={tower(q.number, q.marks)} family="Outfit" />
    <Text style={{ ...bold, color: SUNSET, fontSize: 31, lineHeight: 1, marginLeft: 12, marginBottom: 3 }}>{q.number}</Text>
    <Text style={{ flex: 1, ...bold, fontSize: 15.4 * k, lineHeight: 1.18, marginLeft: 11, marginBottom: 7 }}>{q.topic}</Text>
    <Text style={{ width: 68 * k, textAlign: "right", fontSize: 10.6 * k, lineHeight: 1.3, color: GREY, marginBottom: 7 }}>{spokenMarks(q.marks)}</Text>
  </View>
);

function look(c: DesignContext): PageLook {
  const { k } = c;
  return {
    label: 25,
    marks: 56 * k,
    small: { fontSize: 10.4 * k, lineHeight: 1.4 },
    strong: bold,
    table: {
      outer: { marginTop: 7, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.8 * k, marginBottom: 5 },
      headRow: { backgroundColor: NIGHT },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 9.8 * k, lineHeight: 1.22, paddingVertical: 5.6, paddingHorizontal: 9 },
      row: { backgroundColor: GLOW, borderTopWidth: 1.6, borderColor: "#FFFFFF" },
      cell: { fontSize: 10.4 * k, lineHeight: 1.22, paddingVertical: 5, paddingHorizontal: 9 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.8 * k, marginBottom: 4 }, frame: { backgroundColor: GLOW, paddingVertical: 7 }, gutter: { color: "#B34A1E" } },
    head: (q) => <Street q={q} k={k} />,
    name: (label) => <Text style={{ ...bold, fontSize: 11.2 * k, lineHeight: 1.3 }}>{label}</Text>,
    worth: (marks) => <Text style={{ ...bold, fontSize: 10.4 * k, lineHeight: 1.4 }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.9, borderColor: LINE },
    denied: { color: "#B34A1E" },
    model: { backgroundColor: GLOW, paddingHorizontal: 15, paddingTop: 10, paddingBottom: 6 },
  };
}

function opening(c: DesignContext, scheme: boolean) {
  const { content } = c;
  return (
    <>
      <View wrap={false} style={{ backgroundColor: SUNSET, marginTop: -44, marginLeft: -SIDE, width: A4.width + 1, paddingTop: 38, marginBottom: scheme ? 24 : 16 }}>
        <View style={{ flexDirection: "row", paddingHorizontal: SIDE, marginBottom: scheme ? 24 : 0 }}>
          <View style={{ flex: 1, paddingRight: 20 }}>
            <Text style={{ ...bold, color: NIGHT, fontSize: 12, lineHeight: 1.3 }}>{subjectLine(c, scheme)}</Text>
            <Text style={{ ...bold, color: NIGHT, fontSize: fit(content.title, [[26, 38], [52, 30]], 22), lineHeight: 1.05, marginTop: 4, marginBottom: 7 }}>{content.title}</Text>
            <Text style={{ color: NIGHT, fontSize: 11, lineHeight: 1.35 }}>{[content.unitLabel, c.school].filter(Boolean).join("\n")}</Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={{ ...bold, color: NIGHT, fontSize: 13, lineHeight: 1.35, textAlign: "right" }}>{`${spokenMarks(content.totalMarks)}\n${content.minutes} minutes`}</Text>
            {c.crest ? <View style={{ marginTop: 6, backgroundColor: "#FFFFFF", padding: 3 }}><Crest src={c.crest} size={36} /></View> : null}
          </View>
        </View>
        {scheme ? null : <Picture art={city(outlineOf(content), A4.width + 1, 214, SIDE)} family="Outfit" />}
      </View>
      {scheme ? null : (
        <>
          <Fields line={{ borderBottomWidth: 1.2, borderColor: NIGHT }} name={{ fontSize: 9.8, lineHeight: 1.25, marginBottom: 4, color: GREY }} height={30} />
          <View style={{ marginTop: 13 }}><Lines of={[...content.instructions, "Each window is one mark. Shade the windows as you finish."]} size={11 * c.k} leading={1.42} /></View>
          <Gap size={24} />
        </>
      )}
    </>
  );
}

export const skyline = pageDesign({
  font: "Outfit", size: 11.2, leading: 1.4, ink: NIGHT, left: SIDE, right: SIDE, top: 44, bottom: 62,
  rule: { color: LINE, weight: 0.8 },
  box: <View style={{ width: 11, height: 14, borderWidth: 1.2, borderColor: NIGHT, marginRight: 11 }} />,
  foot: { bottom: 29, look: { fontSize: 9.2, color: GREY }, strong: { ...bold, color: NIGHT } },
  source: { ...bold, fontSize: 15.4 },
  look,
  opening,
});
