import { Fragment } from "react";
import { Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, NeedsRoom, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, schedule, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#10272D";
const PETROL = "#0B4F5C";
const WASH = "#E3EEF0";
const GREY = "#53686D";
const LINE = "#7C9095";
const LEFT = 72;
const RIGHT = 46;
const WIDTH = A4.width - LEFT - RIGHT;
const LABEL = 24;
const MARKS = 54;
const TOP = 46;
const TAB = 74;

const bold = { fontWeight: "bold" as const };

const table = (k: number) => ({
  outer: { marginTop: 8, marginBottom: 12 },
  caption: { ...bold, fontSize: 10.4 * k, marginBottom: 4 },
  headRow: { backgroundColor: PETROL },
  headCell: { ...bold, color: "#FFFFFF", fontSize: 9.6 * k, lineHeight: 1.25, paddingTop: 6, paddingBottom: 4, paddingHorizontal: 7 },
  row: { borderBottomWidth: 0.6, borderColor: LINE },
  cell: { fontSize: 10.4 * k, lineHeight: 1.25, paddingTop: 6, paddingBottom: 4, paddingHorizontal: 7 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.4 * k} title={{ ...bold, fontSize: 10.4 * k, marginBottom: 4 }} frame={{ backgroundColor: WASH, paddingVertical: 7 }} gutter={{ color: PETROL }} />;
}

function Sheet({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      {[A4.height / 2 - 113.4, A4.height / 2 + 113.4].map((y) => <View key={y} fixed style={{ position: "absolute", left: 25.5, top: y - 8.5, width: 17, height: 17, borderRadius: 8.5, borderWidth: 0.6, borderColor: "#B9C6C9" }} />)}
      <Text fixed style={{ position: "absolute", left: LEFT, bottom: 28, fontSize: 9, color: GREY }}>{clip(label, 62)}</Text>
      <Text fixed style={{ position: "absolute", right: RIGHT, width: 60, bottom: 28, textAlign: "right", fontSize: 9, ...bold, color: PETROL }} render={({ pageNumber, totalPages }) => `${pageNumber} of ${totalPages}`} />
      {end ? <EndMark style={{ left: LEFT, width: WIDTH, bottom: 42, fontSize: 9, ...bold, color: PETROL }} /> : null}
    </>
  );
}

function Tab({ number, height = 32 }: { number: number; height?: number }) {
  const size = Math.min(18, height * 0.6);
  return (
    <View style={{ width: TAB, height }}>
      <Svg width={TAB} height={height} style={{ position: "absolute", left: 0, top: 0 }}><Path d={`M0 0 H${TAB} V${height} H14 C6 ${height} 6 ${height - 6} 4 ${height - 12} Z`} fill={PETROL} /></Svg>
      <Text style={{ position: "absolute", left: 12, width: TAB - 24, top: height / 2 - size / 2, textAlign: "center", fontSize: size, lineHeight: 1.15, ...bold, color: "#FFFFFF" }}>{number}</Text>
    </View>
  );
}

function Folder({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const subject = scheme ? `${c.subject} mark scheme` : c.subject;
  const wide = Math.min(430, 92 + subject.length * 6.4);
  return (
    <View style={{ marginTop: -TOP, marginLeft: -LEFT, marginRight: -RIGHT, paddingTop: 26 }}>
      <View style={{ height: 34 }}>
        <Svg width={A4.width} height={34} style={{ position: "absolute", left: 0, top: 0 }}><Path d={`M0 34.5 V0 H${wide - 24} C${wide - 10} 0 ${wide - 10} 8 ${wide - 4} 20 C${wide} 30 ${wide + 4} 34.5 ${wide + 14} 34.5 Z`} fill={PETROL} /></Svg>
        <Text style={{ position: "absolute", left: LEFT, top: 11, fontSize: 11.4, lineHeight: 1.3, ...bold, color: "#FFFFFF" }}>{subject}</Text>
      </View>
      <View style={{ backgroundColor: PETROL, marginTop: -1, paddingLeft: LEFT, paddingRight: RIGHT, paddingTop: 20, paddingBottom: 22, flexDirection: "row" }}>
        <View style={{ flex: 1, paddingRight: 24 }}>
          <Text style={{ ...bold, color: "#FFFFFF", fontSize: fit(content.title, [[24, 38], [48, 31], [80, 25]], 20), lineHeight: 1.12 }}>{content.title}</Text>
          <Text style={{ color: "#D6E6E9", fontSize: 11, lineHeight: 1.35, marginTop: 7 }}>{content.unitLabel}</Text>
          {c.school ? <Text style={{ color: "#FFFFFF", fontSize: 11, lineHeight: 1.35, ...bold, marginTop: 3 }}>{c.school}</Text> : null}
        </View>
        {c.crest ? <View style={{ backgroundColor: "#FFFFFF", padding: 5, height: 62 }}><Crest src={c.crest} size={52} /></View> : null}
      </View>
    </View>
  );
}

function Contents({ c }: { c: DesignContext }) {
  const all = schedule(c.content);
  const tall = all.length > 12 ? 24 : all.length > 8 ? 29 : 36;
  return (
    <View style={{ marginRight: -RIGHT, marginTop: 24, marginBottom: 26 }}>
      {all.map((q) => (
        <View key={q.number} style={{ flexDirection: "row", height: tall, borderTopWidth: 1.2, borderColor: PETROL }}>
          <Text style={{ flex: 1, ...bold, fontSize: all.length > 12 ? 10.4 : 12, lineHeight: 1.2, marginTop: tall / 2 - 8 }}>{clip(q.topic, 58)}</Text>
          <Text style={{ width: 80, textAlign: "right", fontSize: 10.4, lineHeight: 1.2, marginTop: tall / 2 - 7, marginRight: 16, color: GREY }}>{`${q.marks} ${markWord(q.marks)}`}</Text>
          <View style={{ marginTop: -1.2 }}><Tab number={q.number} height={tall - 4} /></View>
        </View>
      ))}
    </View>
  );
}

function Opening({ c }: { c: DesignContext }) {
  const { content } = c;
  return (
    <>
      <Folder c={c} />
      <View style={{ flexDirection: "row", marginTop: 24 }}>
        {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([name, flex], i) => (
          <View key={name} style={{ flex: flex as number, marginLeft: i ? 14 : 0, borderBottomWidth: 0.9, borderColor: INK, paddingBottom: 3 }}>
            <Text style={{ fontSize: 10, lineHeight: 1.3, color: GREY }}>{name}</Text>
          </View>
        ))}
      </View>
      <View style={{ marginTop: 18 }}>
        <Text style={{ ...bold, fontSize: 13, lineHeight: 1.35, marginBottom: 4 }}>{`${content.totalMarks} ${markWord(content.totalMarks)}, ${content.minutes} minutes`}</Text>
        {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11.2 * c.k, lineHeight: 1.4 }}>{t}</Text>)}
      </View>
      <Contents c={c} />
    </>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <NeedsRoom height={150} />
      <View style={{ backgroundColor: WASH, paddingHorizontal: 16, paddingTop: 15, paddingBottom: 9 }}>
        <Text style={{ ...bold, fontSize: 16 * c.k, lineHeight: 1.2, marginBottom: 5, color: PETROL }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginBottom: 6 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 3 : 5} room={66} />
      </View>
      <Gap size={24} />
    </Fragment>
  ));
}

function Head({ q, k }: { q: { number: number; topic: string; marks: number }; k: number }) {
  return (
    <View style={{ flexDirection: "row", marginRight: -RIGHT, borderTopWidth: 1.2, borderColor: PETROL, marginBottom: 14 }}>
      <View style={{ flex: 1, paddingTop: 8, paddingRight: 14 }}>
        <Text style={{ ...bold, fontSize: 14.4 * k, lineHeight: 1.2, color: PETROL }}>{q.topic}</Text>
        <Text style={{ fontSize: 10 * k, lineHeight: 1.2, color: GREY }}>{`${q.marks} ${markWord(q.marks)}`}</Text>
      </View>
      <View style={{ marginTop: -1.2 }}><Tab number={q.number} height={34} /></View>
    </View>
  );
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  return (
    <View>
      <Head q={q} k={c.k} />
      {q.stem ? <Text style={{ marginBottom: 7 }}>{q.stem}</Text> : null}
      <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 5} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

const HELD = 3;
const dots = { marginLeft: LABEL, borderBottomStyle: "dotted" as const };

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold, color: PETROL }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 13, height: 13, borderWidth: 1, borderColor: PETROL, borderBottomLeftRadius: 5, marginRight: 9 }} />
              <Text style={{ width: 18 * k, ...bold }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: MARKS * k, textAlign: "right", fontSize: 10 * k, color: GREY }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={25 * k} color={LINE} weight={1} style={dots} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={25 * k} color={LINE} weight={1} style={dots} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.6 * k, lineHeight: 1.35 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 12, paddingTop: first ? 8 : 0 }}>
          {first ? <Head q={{ number: q.number, topic: q.topic, marks: q.parts.reduce((a, p) => a + p.marks, 0) }} k={k} /> : null}
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <Text style={{ width: LABEL, ...small, ...bold, color: PETROL }}>{label}</Text>
            <Text style={{ flex: 1, ...small, ...bold }}>{text}</Text>
            <Text style={{ width: MARKS * k, textAlign: "right", ...small, ...bold }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
          </View>
          <View style={{ marginLeft: LABEL }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", backgroundColor: WASH, marginBottom: 2, paddingHorizontal: 9, paddingTop: 6, paddingBottom: 4 }}>
                <Text style={{ width: 54 * k, ...small, ...bold }}>{l.level}</Text>
                <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
                <Text style={{ width: 44 * k, textAlign: "right", ...small, ...bold }}>{l.marks}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginTop: 2 }}>
                  <Text style={{ flex: 1, ...small, ...(line.denied ? { ...bold, color: PETROL } : {}) }}>{line.text}</Text>
                  <Text style={{ width: 30, textAlign: "right", ...small, ...bold }}>{line.marks ?? ""}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: LABEL, marginBottom: 18, borderWidth: 0.9, borderColor: PETROL, paddingHorizontal: 12, paddingTop: 9, paddingBottom: 4 }}>
          <Text style={{ ...small, ...bold, color: PETROL, marginBottom: 2 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Hind"), fontSize: 11.4 * k, color: INK, paddingLeft: LEFT, paddingRight: RIGHT, paddingTop: TOP, paddingBottom: 62 });

export const divider: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Sheet label={c.content.title} end />
      <Flow size={11.4 * c.k} lineHeight={1.4}>
        <Opening c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={17} after={12} lead={(q) => <Lead q={q} c={c} />} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Sheet label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11.4 * c.k} lineHeight={1.4}>
        <Folder c={c} scheme />
        <Text style={{ ...bold, fontSize: 12, marginTop: 14, marginBottom: 14 }}>{`${c.content.totalMarks} ${markWord(c.content.totalMarks)}, ${c.content.minutes} minutes`}</Text>
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
