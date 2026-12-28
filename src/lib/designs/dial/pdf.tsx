import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, Flow, Gap, Hold, QuestionFlow, Ruled, face as family, fit, plainLabel, shortPart, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";
import { Choices, Extras, Fields, PageFoot, Picture, SchemeParts, SourceTexts, spokenMarks, type Head, type PageLook } from "../page-parts";
import { INK, RED, face, hours, small, turns, type Turn } from "./clock";

const GREY = "#566067";
const LINE = "#98A1A6";
const SIDE = 44;
const LABEL = 24;
const WIDTH = A4.width - SIDE * 2;
const bold = { fontWeight: "bold" as const };
const heavy = { fontFamily: family("RedHatBlack") };

function look(k: number, all: Map<number, Turn>): PageLook {
  return {
    label: LABEL,
    marks: 54 * k,
    small: { fontSize: 10 * k, lineHeight: 1.42 },
    strong: bold,
    table: {
      outer: { marginTop: 8, marginBottom: 12 },
      caption: { ...bold, fontSize: 10.2 * k, marginBottom: 5 },
      headRow: { backgroundColor: INK },
      headCell: { ...bold, color: "#FFFFFF", fontSize: 9.2 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 8 },
      row: { borderBottomWidth: 0.8, borderColor: LINE },
      cell: { fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 4.8, paddingHorizontal: 8 },
    },
    code: { size: 8.4 * k, title: { ...bold, fontSize: 10.2 * k, marginBottom: 4 }, frame: { backgroundColor: "#F2F4F5", paddingVertical: 7 }, gutter: { color: RED } },
    head: (q) => <Timed q={q} turn={all.get(q.number)!} k={k} />,
    name: (label) => <Text style={{ fontSize: 10.6 * k, lineHeight: 1.34, ...bold }}>{label}</Text>,
    worth: (marks) => <Text style={{ fontSize: 10 * k, lineHeight: 1.42, ...bold }}>{spokenMarks(marks)}</Text>,
    level: { borderTopWidth: 0.8, borderColor: LINE },
    denied: { color: RED },
    model: { borderTopWidth: 2, borderBottomWidth: 2, borderColor: INK, paddingTop: 9, paddingBottom: 5 },
  };
}

function Timed({ q, turn, k }: { q: Head; turn: Turn; k: number }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginBottom: 11 }}>
      <Picture art={small(turn, 50)} family="RedHat" />
      <View style={{ width: q.number > 9 ? 50 : 34, alignItems: "center" }}>
        <Text style={{ ...heavy, fontSize: 30, lineHeight: 1, marginTop: -7 }}>{q.number}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ ...bold, fontSize: 14 * k, lineHeight: 1.2 }}>{q.topic}</Text>
        <Text style={{ fontSize: 9.6 * k, lineHeight: 1.35, color: GREY }}>{`${spokenMarks(q.marks)}. ${turn.start ? `Start at ${turn.start} minutes, finish by ${turn.finish}.` : `Start straight away, finish by ${turn.finish} minutes.`}`}</Text>
      </View>
    </View>
  );
}

function Opening({ c }: { c: DesignContext }) {
  const { content } = c;
  return (
    <>
      <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginLeft: -14, marginBottom: 14 }}>
        <Picture art={face(hours(content), content.minutes, 268)} family="RedHat" heavy="RedHatBlack" />
        <View style={{ flex: 1, paddingLeft: 20 }}>
          {c.crest ? <View style={{ marginBottom: 8 }}><Crest src={c.crest} size={36} /></View> : null}
          {c.school ? <Text style={{ fontSize: 10.4, lineHeight: 1.35, marginBottom: 6 }}>{c.school}</Text> : null}
          <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.35, color: RED }}>{c.subject}</Text>
          <Text style={{ ...heavy, fontSize: fit(content.title, [[24, 32], [50, 25], [80, 20]], 17), lineHeight: 1.12, marginTop: 4, marginBottom: 8 }}>{content.title}</Text>
          <Text style={{ fontSize: 10.4, lineHeight: 1.4 }}>{content.unitLabel}</Text>
          <Text style={{ ...bold, fontSize: 13, lineHeight: 1.35, marginTop: 12 }}>{spokenMarks(content.totalMarks)}</Text>
          <Text style={{ ...bold, fontSize: 13, lineHeight: 1.35 }}>{`${content.minutes} minutes`}</Text>
        </View>
      </View>
      <Fields line={{ borderBottomWidth: 1.2, borderColor: INK }} name={{ fontSize: 9.4, lineHeight: 1.3, marginBottom: 4, color: GREY }} height={30} />
      <View style={{ marginTop: 14 }}>
        {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.8 * c.k, lineHeight: 1.45 }}>{t}</Text>)}
        <Text style={{ fontSize: 10.8 * c.k, lineHeight: 1.45 }}>{`Once round the clock is ${content.minutes} minutes. The numbers show when to move on.`}</Text>
      </View>
      <Gap size={26} />
    </>
  );
}

function SchemeHead({ c }: { c: DesignContext }) {
  return (
    <View wrap={false} style={{ flexDirection: "row", alignItems: "center", marginLeft: -10, marginBottom: 14 }}>
      <Picture art={face(hours(c.content), c.content.minutes, 150)} family="RedHat" heavy="RedHatBlack" />
      <View style={{ flex: 1, paddingLeft: 16 }}>
        <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.35, color: RED }}>{`${c.subject} mark scheme`}</Text>
        <Text style={{ ...heavy, fontSize: fit(c.content.title, [[30, 27], [60, 21]], 17), lineHeight: 1.12, marginTop: 3, marginBottom: 6 }}>{c.content.title}</Text>
        <Text style={{ fontSize: 10.4, lineHeight: 1.4 }}>{c.content.unitLabel}</Text>
        <Text style={{ ...bold, fontSize: 10.4, lineHeight: 1.4 }}>{`${spokenMarks(c.content.totalMarks)} in ${c.content.minutes} minutes`}</Text>
      </View>
    </View>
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
          <Choices p={p} letter={{ width: 18 * k, ...bold }} box={<View style={{ width: 15, height: 15, borderRadius: 7.5, borderWidth: 1.4, borderColor: INK, marginRight: 9 }} />} />
        </View>
        <Text style={{ width: 54 * k, textAlign: "right", ...bold, fontSize: 9.8 * k, lineHeight: 1.62 }}>{spokenMarks(p.marks)}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

const page = (k: number) => ({ fontFamily: family("RedHat"), fontSize: 10.8 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 40, paddingBottom: 62 });
const foot = { fontSize: 8.8, color: GREY };

export const dial: Design = {
  paper: (c) => {
    const all = turns(c.content);
    const l = look(c.k, new Map(all.map((t) => [t.number, t])));
    return (
      <Page size="A4" style={page(c.k)}>
        <PageFoot label={c.content.title} left={SIDE} right={SIDE} bottom={28} look={foot} end="End of questions" strong={{ ...bold, color: INK }} />
        <Flow size={10.8 * c.k} lineHeight={1.45}>
          <Opening c={c} />
          <SourceTexts c={c} look={l} title={{ ...bold, fontSize: 14 * c.k, lineHeight: 1.2, marginBottom: 6 }} frame={{ borderTopWidth: 2, borderColor: INK, paddingTop: 11, width: WIDTH }} />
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
  scheme: (c) => {
    const all = turns(c.content);
    return (
      <Page size="A4" style={page(c.k)}>
        <PageFoot label={`Mark scheme: ${c.content.title}`} left={SIDE} right={SIDE} bottom={28} look={foot} strong={{ ...bold, color: INK }} />
        <Flow size={10.8 * c.k} lineHeight={1.45}>
          <SchemeHead c={c} />
          <SchemeParts c={c} look={look(c.k, new Map(all.map((t) => [t.number, t])))} />
        </Flow>
      </Page>
    );
  },
};
