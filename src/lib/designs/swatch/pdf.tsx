import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, schedule, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";
import { inkOn, pigment, strip } from "./paint";

const INK = "#1A1A1A";
const GREY = "#5F5F5F";
const LINE = "#949494";
const SIDE = 42;
const WIDTH = A4.width - SIDE * 2;
const LABEL = 40;
const MARKS = 52;

const bold = { fontWeight: "bold" as const };
const narrow = { fontFamily: face("BarlowCondensed") };

const table = (k: number, colour = INK) => ({
  outer: { marginTop: 8, marginBottom: 12 },
  caption: { ...bold, fontSize: 10.6 * k, marginBottom: 5 },
  headRow: { borderTopWidth: 7, borderColor: colour },
  headCell: { ...bold, fontSize: 9.8 * k, lineHeight: 1.25, paddingVertical: 5, paddingRight: 8 },
  row: { borderTopWidth: 0.7, borderColor: LINE },
  cell: { fontSize: 10.6 * k, lineHeight: 1.25, paddingVertical: 5, paddingRight: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.4 * k} title={{ ...bold, fontSize: 10.6 * k, marginBottom: 4 }} frame={{ backgroundColor: "#F2F2F2", paddingVertical: 7 }} gutter={{ color: GREY }} />;
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <Text fixed style={{ position: "absolute", left: SIDE, bottom: 28, fontSize: 9, color: GREY }}>{clip(label, 70)}</Text>
      <Text fixed style={{ position: "absolute", right: SIDE, width: 40, bottom: 28, textAlign: "right", fontSize: 9, ...bold }} render={({ pageNumber }) => `${pageNumber}`} />
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 41, fontSize: 9, ...bold }} /> : null}
    </>
  );
}

export function chart(count: number) {
  const across = count <= 5 ? count : count <= 8 ? 4 : 6;
  return { across, height: count <= 5 ? 176 : count <= 8 ? 104 : 58 };
}

function Chart({ c }: { c: DesignContext }) {
  const all = schedule(c.content);
  const { across, height } = chart(all.length);
  const width = (WIDTH - 9 * (across - 1)) / across;
  const small = across > 5;
  return (
    <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 20 }}>
      {all.map((q, i) => (
        <View key={q.number} style={{ width, marginLeft: i % across ? 9 : 0, marginBottom: 12 }}>
          <View style={{ height, backgroundColor: pigment(q.number), paddingHorizontal: 8, justifyContent: "flex-end" }}>
            <Text style={{ ...narrow, fontSize: small ? 30 : 58, lineHeight: 1, color: inkOn(pigment(q.number)), marginBottom: small ? 3 : 5 }}>{q.number}</Text>
          </View>
          <View style={{ borderWidth: 0.7, borderTopWidth: 0, borderColor: LINE, minHeight: small ? 46 : 58, paddingHorizontal: 7, paddingTop: 6, paddingBottom: 5, justifyContent: "space-between" }}>
            <Text style={{ ...bold, fontSize: small ? 8.4 : 10, lineHeight: 1.2 }}>{clip(q.topic, small ? 34 : 60)}</Text>
            <Text style={{ fontSize: small ? 8.4 : 9.6, lineHeight: 1.25, color: GREY, marginTop: 3 }}>{`${q.marks} ${markWord(q.marks)}`}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

function Opening({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  return (
    <View style={{ marginBottom: scheme ? 20 : 22 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
        <View style={{ flex: 1, paddingRight: 20 }}>
          <Text style={{ ...narrow, fontSize: fit(content.title, [[20, 58], [36, 47], [70, 34]], 27), lineHeight: 1.08 }}>{content.title}</Text>
        </View>
        {c.crest ? <Crest src={c.crest} size={50} /> : null}
      </View>
      <View style={{ flexDirection: "row", marginTop: 10 }}>
        <View style={{ flex: 1, paddingRight: 20 }}>
          <Text style={{ ...bold, fontSize: 11.4, lineHeight: 1.35 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
          <Text style={{ fontSize: 10.6, lineHeight: 1.35 }}>{content.unitLabel}</Text>
          {c.school ? <Text style={{ fontSize: 10.6, lineHeight: 1.35 }}>{c.school}</Text> : null}
        </View>
        <View style={{ width: 90 }}>
          <Text style={{ textAlign: "right", ...bold, fontSize: 11.4, lineHeight: 1.35 }}>{`${content.totalMarks} ${markWord(content.totalMarks)}`}</Text>
          <Text style={{ textAlign: "right", fontSize: 10.6, lineHeight: 1.35 }}>{`${content.minutes} minutes`}</Text>
        </View>
      </View>
      {scheme ? null : (
        <>
          <Chart c={c} />
          <View style={{ flexDirection: "row", marginTop: 14 }}>
            {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([name, flex], i) => (
              <View key={name} style={{ flex: flex as number, marginLeft: i ? 14 : 0, borderBottomWidth: 0.9, borderColor: INK, paddingBottom: 3 }}>
                <Text style={{ fontSize: 9.6, lineHeight: 1.25, color: GREY }}>{name}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 16 }}>
            {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.4 }}>{t}</Text>)}
          </View>
        </>
      )}
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <Text style={{ ...narrow, fontSize: 22 * c.k, lineHeight: 1.1, marginBottom: 7 }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginBottom: 6 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={18} />
    </Fragment>
  ));
}

type Shade = { label: string; marks: number };

function PaintStrip({ number, topic, parts, k }: { number: number; topic: string; parts: Shade[]; k: number }) {
  const shades = strip(number, parts.length);
  const total = parts.reduce((a, p) => a + p.marks, 0);
  return (
    <View style={{ marginBottom: 11 }}>
      <View style={{ flexDirection: "row", alignItems: "flex-end", marginBottom: 6 }}>
        <Text style={{ width: LABEL, ...narrow, fontSize: 25 * Math.min(k, 1.2), lineHeight: 1 }}>{number}</Text>
        <Text style={{ flex: 1, ...narrow, fontSize: 19 * k, lineHeight: 1.08 }}>{topic}</Text>
        <Text style={{ width: 66 * k, textAlign: "right", ...bold, fontSize: 10.6 * k, lineHeight: 1.3 }}>{`${total} ${markWord(total)}`}</Text>
      </View>
      <View style={{ flexDirection: "row", height: 26 }}>
        {parts.map((p, i) => (
          <View key={i} style={{ flexGrow: Math.max(p.marks, total / 12), flexBasis: 0, backgroundColor: shades[i], paddingLeft: 7, justifyContent: "center" }}>
            {parts.length > 1 ? <Text style={{ ...bold, fontSize: 10.6, lineHeight: 1.1, color: inkOn(shades[i]) }}>{p.label}</Text> : null}
          </View>
        ))}
      </View>
    </View>
  );
}

function Chip({ label, colour, k }: { label: string; colour: string; k: number }) {
  const size = 21 * Math.min(k, 1.25);
  return (
    <View style={{ width: LABEL }}>
      <View style={{ width: size, height: size, backgroundColor: colour, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ ...bold, fontSize: 11 * Math.min(k, 1.25), lineHeight: 1.1, color: inkOn(colour) }}>{label}</Text>
      </View>
    </View>
  );
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  return (
    <View>
      <PaintStrip number={q.number} topic={q.topic} parts={q.parts.map((p) => ({ label: plainLabel(p.label), marks: p.marks }))} k={c.k} />
      {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
      <Tables of={q.source} look={table(c.k, pigment(q.number))} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

const HELD = 3;
const drawing = (p: PrintPart) => /^\s*(draw|sketch)\b/i.test(p.ask);

function Part({ p, q, k }: { p: PrintPart; q: PrintQuestion; k: number }) {
  const shade = strip(q.number, q.parts.length)[q.parts.indexOf(p)];
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        {p.label ? <Chip label={plainLabel(p.label)} colour={shade} k={k} /> : <View style={{ width: LABEL }} />}
        <View style={{ flex: 1, paddingTop: 2 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 14, height: 14, borderWidth: 1, borderColor: INK, marginRight: 9 }} />
              <Text style={{ width: 18 * k, ...bold }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: MARKS * k, paddingTop: 2, textAlign: "right", fontSize: 10 * k, color: GREY }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
      </View>
      {drawing(p) && p.lines ? <View style={{ height: Math.min(p.lines * 22, 420), marginTop: 9, marginLeft: LABEL, borderWidth: 0.9, borderColor: LINE }} /> : <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} style={{ marginLeft: LABEL }} />}
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) && !drawing(p) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} style={{ marginLeft: LABEL }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.4 * k, lineHeight: 1.38 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => {
        const shades = strip(q.number, q.parts.length);
        return (
          <View style={{ marginBottom: 12, paddingTop: first ? 8 : 0 }}>
            {first ? <PaintStrip number={q.number} topic={q.topic} parts={q.parts.map((p) => ({ label: plainLabel(p.label), marks: p.marks }))} k={k} /> : null}
            <View style={{ flexDirection: "row", marginBottom: 6 }}>
              {label ? <Chip label={label} colour={shades[q.parts.findIndex((p) => p.label === m.label)] ?? shades[0]} k={k} /> : <View style={{ width: LABEL }} />}
              <Text style={{ flex: 1, ...small, ...bold, paddingTop: 2 }}>{text}</Text>
              <Text style={{ width: MARKS * k, paddingTop: 2, textAlign: "right", ...small, ...bold }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
            </View>
            <View style={{ marginLeft: LABEL }}>
              {(m.levels ?? []).map((l, i, levels) => {
                const shade = strip(q.number, levels.length)[i];
                return (
                  <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", marginBottom: 4 }}>
                    <View style={{ width: 62 * k, backgroundColor: shade, paddingHorizontal: 7, paddingVertical: 4, marginRight: 10 }}>
                      <Text style={{ ...small, ...bold, color: inkOn(shade) }}>{l.level}</Text>
                      <Text style={{ ...small, color: inkOn(shade) }}>{l.marks}</Text>
                    </View>
                    <Text style={{ flex: 1, ...small, paddingTop: 4 }}>{l.descriptor}</Text>
                  </View>
                );
              })}
              {m.guidance.map((g, i) => {
                const line = splitCredit(g);
                return (
                  <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                    <Text style={{ flex: 1, ...small, ...(line.denied ? bold : {}) }}>{line.text}</Text>
                    <Text style={{ width: 30, textAlign: "right", ...small, ...bold }}>{line.marks ?? ""}</Text>
                  </View>
                );
              })}
              <Code of={m.listings} k={k} />
            </View>
          </View>
        );
      }}
      model={(q, text) => (
        <View style={{ marginLeft: LABEL, marginBottom: 18, borderWidth: 0.7, borderTopWidth: 9, borderColor: LINE, borderTopColor: pigment(q.number), paddingHorizontal: 12, paddingTop: 8, paddingBottom: 4 }}>
          <Text style={{ ...small, ...bold, marginBottom: 3 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Barlow"), fontSize: 11.4 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 42, paddingBottom: 60 });

export const swatch: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={11.4 * c.k} lineHeight={1.4}>
        <Opening c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={17} after={13} lead={(q) => <Lead q={q} c={c} />} part={(p, q) => <Part p={p} q={q} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11.4 * c.k} lineHeight={1.4}>
        <Opening c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
