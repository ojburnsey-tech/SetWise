import { Fragment } from "react";
import { Circle, Page, Path, Rect, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, passages, plainLabel, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "../kit";

const INK = "#16233D";
const BLUE = "#1B4C9C";
const RED = "#CF2E37";
const PALE = "#E9F0F9";
const GREY = "#54617A";
const LINE = "#7F9CC4";
const SIDE = 40;
const WIDTH = A4.width - SIDE * 2;
const LABEL = 26;
const RING = 40;
const TOP = 50;

const bold = { fontWeight: "bold" as const };

const table = (k: number) => ({
  outer: { marginTop: 8, marginBottom: 12 },
  caption: { ...bold, fontSize: 10.8 * k, marginBottom: 5 },
  frame: { borderWidth: 1, borderColor: BLUE },
  headRow: { borderBottomWidth: 1, borderColor: BLUE, backgroundColor: PALE },
  headCell: { ...bold, color: BLUE, fontSize: 9.4 * k, lineHeight: 1.25, paddingVertical: 5, paddingHorizontal: 8 },
  altRow: { borderTopWidth: 0.5, borderBottomWidth: 0.5, borderColor: LINE },
  cell: { fontSize: 10 * k, lineHeight: 1.25, paddingVertical: 4.6, paddingHorizontal: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.4 * k} title={{ ...bold, fontSize: 10.8 * k, marginBottom: 4 }} frame={{ backgroundColor: PALE, paddingVertical: 7 }} gutter={{ color: BLUE }} />;
}

const PITCH = 38;

function stripes(length: number, deep: number) {
  const count = Math.round(length / PITCH);
  const step = length / count;
  const slant = deep * 0.8;
  return Array.from({ length: count }, (_, i) => ({ colour: i % 2 ? BLUE : RED, x: i * step, w: step * 0.56, slant }));
}

function Edge({ length, deep, upright }: { length: number; deep: number; upright?: boolean }) {
  return (
    <Svg width={upright ? deep : length} height={upright ? length : deep}>
      {stripes(length, deep).map((s, i) => {
        const [a, b, c, d] = [s.x + s.slant, s.x + s.slant + s.w, s.x + s.w, s.x].map((v) => Math.min(length, v));
        return <Path key={i} fill={s.colour} d={upright ? `M0 ${a} L0 ${b} L${deep} ${c} L${deep} ${d} Z` : `M${a} 0 L${b} 0 L${c} ${deep} L${d} ${deep} Z`} />;
      })}
    </Svg>
  );
}

export function perforations(width: number, height: number, radius: number) {
  const across = Math.round(width / (radius * 3));
  const down = Math.round(height / (radius * 3));
  const out: [number, number][] = [];
  for (let i = 0; i <= across; i++) out.push([(width * i) / across, 0], [(width * i) / across, height]);
  for (let i = 1; i < down; i++) out.push([0, (height * i) / down], [width, (height * i) / down]);
  return out;
}

function Stamp({ width, height, colour, value, caption, on = "#FFFFFF" }: { width: number; height: number; colour: string; value: number; caption: string; on?: string }) {
  const radius = width > 60 ? 3 : 2.1;
  return (
    <View style={{ width, height }}>
      <Svg width={width + radius * 2} height={height + radius * 2} style={{ position: "absolute", left: -radius, top: -radius }}>
        <Rect x={radius} y={radius} width={width} height={height} fill={colour} />
        {perforations(width, height, radius).map(([x, y], i) => <Circle key={i} cx={x + radius} cy={y + radius} r={radius} fill={on} />)}
      </Svg>
      <Text style={{ position: "absolute", left: 0, width, top: height * 0.17, textAlign: "center", ...bold, fontSize: height * (value > 99 ? 0.33 : 0.42), lineHeight: 1, color: "#FFFFFF" }}>{value}</Text>
      <Text style={{ position: "absolute", left: 0, width, bottom: height * 0.13, textAlign: "center", ...bold, fontSize: Math.max(7.6, height * 0.125), lineHeight: 1.1, color: "#FFFFFF" }}>{caption}</Text>
    </View>
  );
}

function Postmark({ minutes }: { minutes: number }) {
  const wave = (y: number) => `M70 ${y} q7 -5 14 0 t14 0 t14 0 t14 0 t14 0`;
  return (
    <View style={{ width: 142, height: 74 }}>
      <Svg width={142} height={74} style={{ position: "absolute", left: 0, top: 0 }}>
        <Circle cx={37} cy={37} r={35} fill="none" stroke={INK} strokeWidth={1.3} />
        <Circle cx={37} cy={37} r={30.5} fill="none" stroke={INK} strokeWidth={0.7} />
        {[19, 28, 37, 46, 55].map((y) => <Path key={y} d={wave(y)} fill="none" stroke={INK} strokeWidth={1.1} />)}
      </Svg>
      <Text style={{ position: "absolute", left: 0, width: 74, top: 18, textAlign: "center", ...bold, fontSize: 23, lineHeight: 1 }}>{minutes}</Text>
      <Text style={{ position: "absolute", left: 0, width: 74, top: 43, textAlign: "center", fontSize: 9, lineHeight: 1.1 }}>minutes</Text>
    </View>
  );
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", left: 0, top: 0 }}><Edge length={A4.width} deep={11} /></View>
      <Text fixed style={{ position: "absolute", left: SIDE, bottom: 28, fontSize: 9, color: GREY }}>{clip(label, 66)}</Text>
      <Text fixed style={{ position: "absolute", right: SIDE, width: 60, bottom: 28, textAlign: "right", fontSize: 9, ...bold, color: BLUE }} render={({ pageNumber, totalPages }) => `${pageNumber} of ${totalPages}`} />
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 41, fontSize: 9, ...bold, color: BLUE }} /> : null}
    </>
  );
}

function Envelope({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  const deep = 11;
  return (
    <View style={{ width: WIDTH, minHeight: scheme ? 178 : 296, paddingTop: 30, paddingBottom: scheme ? 28 : 130, backgroundColor: PALE, marginTop: scheme ? -12 : -10, marginBottom: 20 }}>
      <View style={{ position: "absolute", left: 0, top: 0 }}><Edge length={WIDTH} deep={deep} /></View>
      <View style={{ position: "absolute", left: 0, bottom: 0 }}><Edge length={WIDTH} deep={deep} /></View>
      <View style={{ position: "absolute", left: 0, top: deep, bottom: deep, width: deep, overflow: "hidden" }}><Edge length={WIDTH} deep={deep} upright /></View>
      <View style={{ position: "absolute", right: 0, top: deep, bottom: deep, width: deep, overflow: "hidden" }}><Edge length={WIDTH} deep={deep} upright /></View>
      <View style={{ marginLeft: 32, width: 240 }}>
        {c.crest || c.school ? (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            {c.crest ? <View style={{ marginRight: 8 }}><Crest src={c.crest} size={32} /></View> : null}
            <Text style={{ flex: 1, fontSize: 9.8, lineHeight: 1.3 }}>{c.school ?? ""}</Text>
          </View>
        ) : null}
        <Text style={{ ...bold, fontSize: 11, lineHeight: 1.3, color: BLUE }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ ...bold, fontSize: fit(content.title, [[24, 33], [48, 26], [80, 19]], 16), lineHeight: 1.08, marginTop: 5, marginBottom: 6 }}>{content.title}</Text>
        <Text style={{ fontSize: 9.8, lineHeight: 1.35 }}>{content.unitLabel}</Text>
      </View>
      <View style={{ position: "absolute", right: 34, top: 32 }}><Stamp width={74} height={90} colour={RED} value={content.totalMarks} caption={markWord(content.totalMarks)} on={PALE} /></View>
      <View style={{ position: "absolute", right: 94, top: 42 }}><Postmark minutes={content.minutes} /></View>
      {scheme ? null : (
        <View style={{ position: "absolute", right: 34, bottom: 34, width: 244 }}>
          {["Name", "Class", "Date"].map((name) => (
            <View key={name} style={{ height: 31, borderBottomWidth: 0.9, borderColor: INK, justifyContent: "flex-end" }}>
              <Text style={{ fontSize: 9.6, lineHeight: 1.3, marginBottom: 3, color: GREY }}>{name}</Text>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}

function Opening({ c }: { c: DesignContext }) {
  return (
    <>
      <Envelope c={c} />
      {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 11 * c.k, lineHeight: 1.42 }}>{t}</Text>)}
      <Gap size={24} />
    </>
  );
}

function Sources({ c }: { c: DesignContext }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View>
        <Text style={{ ...bold, fontSize: 17 * c.k, lineHeight: 1.2, marginBottom: 6, color: BLUE }} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginBottom: 6 }}>{p}</Text>)}
        <Tables of={cs} look={table(c.k)} columns={c.large ? 4 : 6} />
      </View>
      <Gap size={20} />
    </Fragment>
  ));
}

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  return (
    <View>
      <Address q={q} k={c.k}>{q.stem}</Address>
      <Tables of={q.source} look={table(c.k)} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={c.k} />
    </View>
  );
}

function Address({ q, k, children }: { q: { number: number; topic: string; marks: number }; k: number; children?: string }) {
  return (
    <View style={{ flexDirection: "row", marginBottom: 9 }}>
      <View style={{ flex: 1, paddingRight: 22, paddingTop: 3, justifyContent: children ? "flex-start" : "flex-end" }}>
        <Text style={{ ...bold, fontSize: 15.6 * k, lineHeight: 1.2 }}>{q.topic}</Text>
        {children ? <Text style={{ marginTop: 6 }}>{children}</Text> : null}
      </View>
      <View style={{ paddingTop: 2 }}><Stamp width={48} height={57} colour={q.number % 2 ? BLUE : RED} value={q.number} caption={`${q.marks} ${markWord(q.marks)}`} /></View>
    </View>
  );
}

function Ring({ marks, k }: { marks: number; k: number }) {
  const size = 23 * Math.min(k, 1.3);
  return (
    <View style={{ width: RING, alignItems: "flex-end" }}>
      <View style={{ width: size, height: size, borderRadius: size / 2, borderWidth: 1.1, borderColor: INK, alignItems: "center", justifyContent: "center" }}>
        <Text style={{ ...bold, fontSize: 10.6 * Math.min(k, 1.3), lineHeight: 1.05 }}>{marks}</Text>
      </View>
    </View>
  );
}

const HELD = 3;

function Part({ p, k }: { p: PrintPart; k: number }) {
  return (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ width: LABEL, ...bold, color: BLUE }}>{plainLabel(p.label)}</Text>
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 13, height: 15, borderWidth: 1.1, borderStyle: "dashed", borderColor: BLUE, marginRight: 9 }} />
              <Text style={{ width: 18 * k, ...bold }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Ring marks={p.marks} k={k} />
      </View>
      <Ruled n={heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > heldLines(p.lines, HELD) ? <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24.5 * k} color={LINE} weight={0.8} style={{ marginLeft: LABEL }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 10.2 * k, lineHeight: 1.4 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 12, paddingTop: first ? 8 : 0 }}>
          {first ? <Address q={{ number: q.number, topic: q.topic, marks: q.parts.reduce((a, p) => a + p.marks, 0) }} k={k} /> : null}
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <Text style={{ width: LABEL, ...small, ...bold, color: BLUE }}>{label}</Text>
            <Text style={{ flex: 1, ...small, ...bold }}>{text}</Text>
            <Ring marks={m.marks} k={k} />
          </View>
          <View style={{ marginLeft: LABEL }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", borderTopWidth: 0.7, borderColor: LINE, paddingVertical: 5 }}>
                <Text style={{ width: 54 * k, ...small, ...bold, color: BLUE }}>{l.level}</Text>
                <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
                <Text style={{ width: 44 * k, textAlign: "right", ...small, ...bold }}>{l.marks}</Text>
              </View>
            ))}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                  <Text style={{ flex: 1, ...small, ...(line.denied ? { ...bold, color: "#B0232C" } : {}) }}>{line.text}</Text>
                  <Text style={{ width: 31, textAlign: "right", paddingRight: 8, ...small, ...bold }}>{line.marks ?? ""}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: LABEL, marginBottom: 18, backgroundColor: PALE, paddingHorizontal: 13, paddingTop: 10, paddingBottom: 6 }}>
          <Text style={{ ...small, ...bold, color: BLUE, marginBottom: 3 }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Bricolage"), fontSize: 11 * k, color: INK, paddingHorizontal: SIDE, paddingTop: TOP, paddingBottom: 60 });

export const airmail: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={c.content.title} end />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Opening c={c} />
        <Sources c={c} />
        <QuestionFlow c={c} space={17} after={12} lead={(q) => <Lead q={q} c={c} />} part={(p) => <Part p={p} k={c.k} />} tail={(p) => <Tail p={p} k={c.k} />} />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={11 * c.k} lineHeight={1.42}>
        <Envelope c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
