import { Fragment } from "react";
import { Circle, Ellipse, G, Line, Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, QuestionFlow, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, schedule, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion } from "../kit";

const INK = "#14181B";
const SLATE = "#B4C8D3";
const DEEP = "#2C4958";
const LINE = "#7D8A91";
const SIDE = 54;
const WIDTH = A4.width - SIDE * 2;
const LABEL = 26;
const MARKS = 62;
const TOP = 48;
const SPACE = 11;

const bold = { fontWeight: "bold" as const };

const table = (k: number) => ({
  outer: { marginTop: 10, marginBottom: 12 },
  caption: { ...bold, fontSize: 10 * k, marginBottom: 5 },
  frame: { borderTopWidth: 1.8, borderBottomWidth: 1.8, borderColor: INK },
  headRow: { borderBottomWidth: 0.7, borderColor: INK },
  headCell: { ...bold, fontSize: 8.8 * k, lineHeight: 1.3, paddingVertical: 5, paddingRight: 8 },
  cell: { fontSize: 9.6 * k, lineHeight: 1.3, paddingVertical: 3.6, paddingRight: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.2 * k} title={{ ...bold, fontSize: 10 * k, marginBottom: 5 }} frame={{ borderTopWidth: 0.7, borderBottomWidth: 0.7, borderColor: INK, paddingVertical: 7 }} gutter={{ color: DEEP }} />;
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <Text fixed style={{ position: "absolute", left: SIDE, bottom: 30, fontSize: 8.4, color: DEEP }}>{clip(label, 44)}</Text>
      <Text fixed style={{ position: "absolute", left: SIDE, width: WIDTH, bottom: 30, textAlign: "center", fontSize: 9.4, ...bold }} render={({ pageNumber }) => `${pageNumber}`} />
      {end ? <EndMark style={{ right: SIDE, width: 120, bottom: 30, textAlign: "right", fontSize: 8.4, color: DEEP }} /> : null}
    </>
  );
}

function Melody({ c }: { c: DesignContext }) {
  const all = schedule(c.content);
  const marks = all.map((q) => q.marks);
  const [low, high] = [Math.min(...marks), Math.max(...marks)];
  const start = 44;
  const step = (WIDTH - start - 9) / all.length;
  const named = all.length <= 7;
  return (
    <View style={{ width: WIDTH, height: 124, marginTop: 20 }}>
      <Svg width={WIDTH} height={124} style={{ position: "absolute", left: 0, top: 0 }}>
        <G transform="translate(0 38)">
          {[0, 1, 2, 3, 4].map((i) => <Line key={i} x1={0} x2={WIDTH} y1={i * SPACE} y2={i * SPACE} stroke={INK} strokeWidth={0.8} />)}
          <Path d="M9.2 9.6 C9.2 2.4 14.4 -0.8 19.2 -0.8 C26.4 -0.8 29.6 4.8 29.6 11.4 C29.6 24 19.2 32.6 8.6 37.4 C17.8 30.6 24.2 23 24.2 11.4 C24.2 4.8 22.8 1 18.4 1 C14.4 1 11.6 3.6 10.8 7.8 Z" fill={INK} />
          <Circle cx={13.2} cy={SPACE} r={4.1} fill={INK} />
          <Circle cx={34.4} cy={SPACE / 2} r={1.9} fill={INK} />
          <Circle cx={34.4} cy={SPACE * 1.5} r={1.9} fill={INK} />
          {all.map((q, i) => {
            const pitch = high === low ? 4 : Math.round(((q.marks - low) / (high - low)) * 8);
            const x = start + step * (i + 0.5);
            const y = SPACE * 4 - (pitch * SPACE) / 2;
            const up = pitch < 4;
            const edge = start + step * (i + 1);
            const last = i === all.length - 1;
            return (
              <G key={q.number}>
                <Ellipse cx={x} cy={y} rx={6.9} ry={4.9} fill={INK} transform={`rotate(-20 ${x} ${y})`} />
                <Line x1={up ? x + 6.2 : x - 6.2} x2={up ? x + 6.2 : x - 6.2} y1={up ? y - 1.6 : y + 1.6} y2={up ? y - 35 : y + 35} stroke={INK} strokeWidth={1.2} />
                <Line x1={last ? WIDTH - 8 : edge} x2={last ? WIDTH - 8 : edge} y1={0} y2={SPACE * 4} stroke={INK} strokeWidth={0.8} />
              </G>
            );
          })}
          <Line x1={WIDTH - 2} x2={WIDTH - 2} y1={-0.4} y2={SPACE * 4 + 0.4} stroke={INK} strokeWidth={4} />
        </G>
      </Svg>
      {all.map((q, i) => (
        <View key={q.number} style={{ position: "absolute", left: start + step * i, width: step, top: 95 }}>
          <Text style={{ textAlign: "center", fontSize: 9, lineHeight: 1.3, ...bold }}>{named ? `Question ${q.number}` : q.number}</Text>
          <Text style={{ textAlign: "center", fontSize: 8.6, lineHeight: 1.3 }}>{named ? `${q.marks} ${markWord(q.marks)}` : q.marks}</Text>
        </View>
      ))}
    </View>
  );
}

function Cover({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const centre = { textAlign: "center" as const };
  return (
    <>
      <View style={{ backgroundColor: SLATE, marginTop: -TOP, marginHorizontal: -SIDE, paddingHorizontal: SIDE, paddingTop: 38, paddingBottom: scheme ? 26 : 18, alignItems: "center" }}>
        {c.crest ? <View style={{ marginBottom: 8 }}><Crest src={c.crest} size={46} /></View> : null}
        {c.school ? <Text style={{ ...centre, fontSize: 10.4, lineHeight: 1.3, marginBottom: 6 }}>{c.school}</Text> : null}
        <Text style={{ ...centre, fontSize: 11.4, lineHeight: 1.3, ...bold, color: DEEP }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ ...centre, ...bold, fontSize: fit(content.title, [[26, 36], [52, 28], [80, 22]], 18), lineHeight: 1.22, marginTop: 6, marginBottom: 10 }}>{content.title}</Text>
        <Text style={{ ...centre, fontSize: 9.8, lineHeight: 1.35 }}>{content.unitLabel}</Text>
        <Text style={{ ...centre, fontSize: 11.4, lineHeight: 1.35, ...bold, marginTop: 12 }}>{`${content.totalMarks} ${markWord(content.totalMarks)} in ${content.minutes} minutes`}</Text>
        {scheme ? null : <Melody c={c} />}
      </View>
      {scheme ? <Gap size={24} /> : (
        <View style={{ marginTop: 9, marginBottom: 26 }}>
          <Text style={{ ...centre, fontSize: 8.6, lineHeight: 1.3, color: DEEP }}>The higher the note, the more marks its question is worth.</Text>
          <View style={{ flexDirection: "row", marginTop: 24 }}>
            {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([name, flex], i) => (
              <View key={name} style={{ flex: flex as number, marginLeft: i ? 16 : 0, borderBottomWidth: 0.8, borderColor: INK, paddingBottom: 3 }}>
                <Text style={{ fontSize: 9.4, lineHeight: 1.3 }}>{name}</Text>
              </View>
            ))}
          </View>
          <View style={{ marginTop: 15 }}>
            {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.2 * c.k, lineHeight: 1.5 }}>{t}</Text>)}
          </View>
        </View>
      )}
    </>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <Text style={{ ...bold, fontSize: 15 * c.k, lineHeight: 1.25, marginBottom: 7 }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ textIndent: j ? 16 : 0 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={18} />
    </Fragment>
  ));
}

function Rehearsal({ number, topic, marks, k }: { number: number; topic: string; marks: number; k: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 9 }}>
      <View style={{ minWidth: 26 * Math.min(k, 1.2), height: 26 * Math.min(k, 1.2), paddingHorizontal: 5, borderWidth: 1.6, borderColor: INK, alignItems: "center", justifyContent: "center", marginRight: 11 }}>
        <Text style={{ ...bold, fontSize: 14 * Math.min(k, 1.2), lineHeight: 1 }}>{number}</Text>
      </View>
      <Text style={{ flex: 1, ...bold, fontSize: 13.4 * k, lineHeight: 1.25 }}>{topic}</Text>
      <Text style={{ width: MARKS * k, textAlign: "right", fontSize: 9.6 * k, lineHeight: 1.3 }}>{`${marks} ${markWord(marks)}`}</Text>
    </View>
  );
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  return (
    <View>
      <Rehearsal number={q.number} topic={q.topic} marks={q.marks} k={c.k} />
      {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
      <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

type Row = { opens: boolean; ends: boolean; gap: boolean };

export function staves(count: number): Row[] {
  const groups = Math.ceil(count / 5);
  const out: Row[] = [];
  for (let g = 0; g < groups; g++) {
    const size = Math.floor(count / groups) + (g < count % groups ? 1 : 0);
    for (let i = 0; i < size; i++) out.push({ opens: i === 0, ends: g === groups - 1, gap: i === 0 && g > 0 });
  }
  return out;
}

function StaveRows({ rows, k }: { rows: Row[]; k: number }) {
  return rows.map((r, i) => (
    <View key={i} style={{ height: (r.gap ? 32 : 24) * k, marginLeft: LABEL, borderBottomWidth: 0.7, borderBottomColor: LINE }}>
      {r.opens ? null : (
        <>
          <View style={{ position: "absolute", left: 0, top: -0.7, bottom: -0.7, width: 0.9, backgroundColor: INK }} />
          <View style={{ position: "absolute", right: r.ends ? 5 : 0, top: -0.7, bottom: -0.7, width: 0.9, backgroundColor: INK }} />
          {r.ends ? <View style={{ position: "absolute", right: 0, top: -0.7, bottom: -0.7, width: 3, backgroundColor: INK }} /> : null}
        </>
      )}
    </View>
  ));
}

const HELD = 3;

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <Svg width={17} height={12} style={{ marginRight: 8 }}><Ellipse cx={8.5} cy={6} rx={6.8} ry={4.6} fill="none" stroke={INK} strokeWidth={1.2} transform="rotate(-20 8.5 6)" /></Svg>
              <Text style={{ width: 20 * k, ...bold }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: MARKS * k, textAlign: "right", fontSize: 9.6 * k }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
      </View>
      <StaveRows rows={staves(p.lines).slice(0, HELD)} k={k} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  const groups = staves(p.lines).slice(HELD).reduce<Row[][]>((out, row) => (row.opens || !out.length ? [...out, [row]] : [...out.slice(0, -1), [...out[out.length - 1], row]]), []);
  return groups.map((rows, i) => <View key={i} wrap={false}><StaveRows rows={rows} k={k} /></View>);
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 9.6 * k, lineHeight: 1.45 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 13, paddingTop: first ? 10 : 0 }}>
          {first ? <Rehearsal number={q.number} topic={q.topic} marks={q.parts.reduce((a, p) => a + p.marks, 0)} k={k} /> : null}
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <Text style={{ width: LABEL, ...small, ...bold }}>{label}</Text>
            <Text style={{ flex: 1, ...small, ...bold }}>{text}</Text>
            <Text style={{ width: MARKS * k, textAlign: "right", ...small }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
          </View>
          <View style={{ marginLeft: LABEL }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", borderTopWidth: 0.6, borderColor: LINE, paddingVertical: 5 }}>
                <View style={{ width: 76 * k }}>
                  <Text style={{ ...small, ...bold }}>{l.level}</Text>
                  <Text style={small}>{`${l.marks} marks`}</Text>
                </View>
                <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                  <Text style={{ flex: 1, ...small, ...(line.denied ? { color: DEEP, ...bold } : {}) }}>{line.text}</Text>
                  <Text style={{ width: 34, textAlign: "right", ...small, ...bold }}>{line.marks ?? ""}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: LABEL, marginBottom: 20, borderTopWidth: 0.7, borderBottomWidth: 3, borderColor: INK, paddingTop: 8, paddingBottom: 6 }}>
          <Text style={{ ...small, ...bold, marginBottom: 4 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Caslon"), fontSize: 10.4 * k, color: INK, paddingHorizontal: SIDE, paddingTop: TOP, paddingBottom: 62 });

export const stave: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={10.4 * c.k} lineHeight={1.5}>
        <Cover c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={18} after={14} lead={(q) => <Lead q={q} c={c} />} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={10.4 * c.k} lineHeight={1.5}>
        <Cover c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
