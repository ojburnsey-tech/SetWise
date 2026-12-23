import { Fragment, type ReactNode } from "react";
import { Page, Text, View } from "@react-pdf/renderer";
import { A4, Crest, EndMark, Flow, Hold, Listings, QuestionFlow, Ruled, SchemeFlow, Tables, clip, face, fit, markWord, paragraphs, plainLabel, shortPart, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion } from "../kit";
import { breakLines } from "../measure";

const INK = "#141414";
const RULE = "#8B8580";
const SALMON = "#F8E3D6";
const SIDE = 42;
const WIDTH = A4.width - SIDE * 2;
const GUTTER = 20;
const NUMBER = 46;

const headline = { fontFamily: face("RuhlBlack") };

const table = (k: number) => ({
  outer: { backgroundColor: SALMON, paddingHorizontal: 12, paddingTop: 10, paddingBottom: 8, marginTop: 8, marginBottom: 14, borderTopWidth: 2.4, borderColor: INK },
  caption: { fontWeight: "bold" as const, fontSize: 11.4 * k, lineHeight: 1.25, marginBottom: 5 },
  headRow: { borderBottomWidth: 0.8, borderColor: INK },
  headCell: { fontWeight: "bold" as const, fontSize: 9.8 * k, lineHeight: 1.25, paddingVertical: 4, paddingRight: 8 },
  row: { borderBottomWidth: 0.4, borderColor: RULE },
  lastRow: { borderBottomWidth: 0 },
  cell: { fontSize: 10.4 * k, lineHeight: 1.3, paddingVertical: 4, paddingRight: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ fontWeight: "bold", fontSize: 11 * k, marginBottom: 4 }} frame={{ backgroundColor: SALMON, borderTopWidth: 2.4, borderColor: INK, paddingVertical: 7 }} gutter={{ color: "#6B625B" }} />;
}

function Foot({ label, end }: { label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", left: SIDE, right: SIDE, bottom: 24, borderTopWidth: 0.6, borderColor: INK, paddingTop: 5, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 9 }}>{clip(label, 78)}</Text>
        <Text style={{ fontSize: 9, fontWeight: "bold" }} render={({ pageNumber }) => `${pageNumber}`} />
      </View>
      {end ? <EndMark style={{ left: SIDE, width: WIDTH, bottom: 46, fontSize: 10, textAlign: "center" }} /> : null}
    </>
  );
}

function Masthead({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const { content } = c;
  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", alignItems: "center", justifyContent: "center", minHeight: 58, paddingBottom: 9 }}>
        {c.crest ? <View style={{ marginRight: 14 }}><Crest src={c.crest} size={46} /></View> : null}
        <Text style={{ ...headline, maxWidth: c.crest ? WIDTH - 70 : WIDTH, textAlign: "center", fontSize: titleSize(content.title), lineHeight: 1.02 }}>{content.title}</Text>
      </View>
      <View style={{ borderTopWidth: 3, borderColor: INK, paddingTop: 1.8 }}>
        <View style={{ borderTopWidth: 0.7, borderBottomWidth: 0.7, borderColor: INK, flexDirection: "row", justifyContent: "space-between", paddingVertical: 5 }}>
          <Text style={{ fontSize: 10.4, lineHeight: 1.25, fontWeight: "bold" }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
          {c.school ? <Text style={{ fontSize: 10.4, lineHeight: 1.25 }}>{clip(c.school, 44)}</Text> : null}
          <Text style={{ fontSize: 10.4, lineHeight: 1.25, fontWeight: "bold" }}>{`${content.totalMarks} ${markWord(content.totalMarks)}, ${content.minutes} minutes`}</Text>
        </View>
      </View>
      <Text style={{ fontSize: 10.4, lineHeight: 1.3, textAlign: "center", marginTop: 7 }}>{content.unitLabel}</Text>
      {scheme ? null : (
        <>
          <View style={{ flexDirection: "row", marginTop: 13 }}>
            {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([label, flex], i) => (
              <View key={label} style={{ flex: flex as number, flexDirection: "row", alignItems: "flex-end", marginLeft: i ? 14 : 0 }}>
                <Text style={{ fontSize: 10.4, lineHeight: 1.2, marginRight: 6 }}>{label}</Text>
                <View style={{ flex: 1, height: 18, borderBottomWidth: 0.7, borderColor: INK }} />
              </View>
            ))}
          </View>
          <View style={{ marginTop: 12 }}>
            {content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 10.8 * c.k, lineHeight: 1.4, textAlign: "center" }}>{t}</Text>)}
          </View>
        </>
      )}
    </View>
  );
}

const quoted = (t: string) => t.replace(/(^|[\s(\[])"/g, "$1“").replace(/"/g, "”").replace(/(\p{L})'/gu, "$1’").replace(/(^|[\s(\[])'/g, "$1‘");

function titleSize(title: string) {
  return fit(title, [[20, 54], [30, 42], [52, 31], [84, 25]], 20);
}

function roomUnderMasthead({ content, crest, k }: DesignContext) {
  const size = titleSize(content.title);
  const title = Math.max(58, breakLines(content.title, "FrankRuhlLibre-Black", size, crest ? WIDTH - 70 : WIDTH).length * size * 1.02 + 9);
  const instructions = content.instructions.reduce((sum, t) => sum + breakLines(t, "Newsreader-Regular", 10.8 * k, WIDTH).length, 0) * 15.2 * k;
  return A4.height - 96 - title - instructions - 118;
}

function Columns({ title, titleHeight, text, k, large, room }: { title: ReactNode; titleHeight: number; text: string[]; k: number; large: boolean; room?: number }) {
  const size = 10.8 * k;
  const lead = size * 1.34;
  const count = !large && text.join(" ").length > 1500 ? 3 : 2;
  const width = (WIDTH - GUTTER * (count - 1)) / count;
  const indent = size * 1.1;
  const lines = text.flatMap((p, j) => breakLines(quoted(p), "Newsreader-Regular", size, width - 2, j ? indent : 0).map((value, i) => ({ value, indent: j > 0 && i === 0 })));
  const page = Math.floor(715 / lead);
  const whole = Math.floor((715 - titleHeight) / lead);
  const beneath = Math.floor(((room ?? 0) - titleHeight) / lead);
  const fits = lines.length <= whole * count;
  const starts = room !== undefined && beneath >= 8 && lines.length > beneath * count;
  const bands: (typeof lines)[] = [];
  for (let rest = lines, cap = starts ? beneath : whole; rest.length; cap = page) {
    bands.push(rest.slice(0, cap * count));
    rest = rest.slice(cap * count);
  }
  return bands.map((band, b) => {
    const tall = Math.ceil(band.length / count);
    return (
      <View key={b} wrap={false} break={b > 0 || (!fits && !starts)}>
        {b ? null : title}
        <View style={{ flexDirection: "row", marginBottom: 12 }}>
          {Array.from({ length: count }, (_, i) => (
            <View key={i} style={{ width: width + (i ? GUTTER / 2 : 0), marginLeft: i ? GUTTER / 2 : 0, paddingLeft: i ? GUTTER / 2 : 0, borderLeftWidth: i ? 0.5 : 0, borderColor: RULE }}>
              {band.slice(i * tall, (i + 1) * tall).map((line, n) => (
                <Text key={n} style={{ height: lead, fontSize: size, lineHeight: 1.25, paddingLeft: line.indent ? indent : 0 }}>{line.value}</Text>
              ))}
            </View>
          ))}
        </View>
      </View>
    );
  });
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => {
    const size = fit(cs.title, [[24, 30], [40, 26], [58, 21.5]], 19) * Math.min(k, 1.2);
    const height = breakLines(cs.title, "FrankRuhlLibre-Black", size, WIDTH).length * size * 1.06 + 20;
    const title = (
      <View style={{ borderTopWidth: 0.7, borderColor: INK, paddingTop: 10, marginBottom: 9 }}>
        <Text style={{ ...headline, fontSize: size, lineHeight: 1.06 }}>{cs.title}</Text>
      </View>
    );
    return (
      <Fragment key={i}>
        <Columns title={title} titleHeight={height} text={cs.body.flatMap(paragraphs)} k={k} large={c.large} room={i ? undefined : roomUnderMasthead(c)} />
        <Tables of={cs} look={table(k)} columns={c.large ? 4 : 6} />
      </Fragment>
    );
  });
}

const HELD = 3;
const LINE = { height: 24, color: "#A09A94" };

function Lead({ q, c }: { q: PrintQuestion; c: DesignContext }) {
  const k = c.k;
  if (!q.stem && !q.hasExtras) return null;
  return (
    <View style={{ borderTopWidth: 2.4, borderColor: INK, paddingTop: 9, marginBottom: 9 }}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ ...headline, width: NUMBER, fontSize: 30, lineHeight: 0.95, marginTop: -9 }}>{q.number}</Text>
        <Text style={{ flex: 1 }}>{q.stem ?? ""}</Text>
      </View>
      <Tables of={q.source} look={table(k)} columns={c.large ? 4 : 6} />
      <Code of={q.source.listings} k={k} />
    </View>
  );
}

function Part({ p, q, first, k }: { p: PrintPart; q: PrintQuestion; first: boolean; k: number }) {
  const opens = first && !q.stem && !q.hasExtras;
  return (
    <Hold when={shortPart(p)} style={opens ? { borderTopWidth: 2.4, borderColor: INK, paddingTop: 9 } : { paddingTop: 2 }}>
      <View style={{ flexDirection: "row", marginBottom: 2 }}>
        <View style={{ width: NUMBER }}>{opens ? <Text style={{ ...headline, fontSize: 30, lineHeight: 0.95, marginTop: -9 }}>{q.number}</Text> : null}</View>
        {p.label ? <Text style={{ width: 20 * k, fontWeight: "bold" }}>{plainLabel(p.label)}</Text> : null}
        <View style={{ flex: 1 }}>
          <Text>{p.ask}</Text>
          {p.options.map((o) => (
            <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
              <View style={{ width: 12, height: 12, borderWidth: 0.9, borderColor: INK, marginRight: 8 }} />
              <Text style={{ width: 17 * k, fontWeight: "bold" }}>{o.letter}</Text>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
        <Text style={{ width: 58 * k, textAlign: "right", fontWeight: "bold", fontSize: 11 * k }}>{`${p.marks} ${markWord(p.marks)}`}</Text>
      </View>
      <Ruled n={Math.min(HELD, p.lines)} height={LINE.height * k} color={LINE.color} style={{ marginLeft: NUMBER }} />
    </Hold>
  );
}

function Tail({ p, k }: { p: PrintPart; k: number }) {
  return p.lines > HELD ? <Ruled n={p.lines - HELD} height={LINE.height * k} color={LINE.color} style={{ marginLeft: NUMBER }} /> : null;
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  const small = { fontSize: 11 * k, lineHeight: 1.36 };
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ borderTopWidth: first ? 2.4 : 0.5, borderColor: first ? INK : RULE, paddingTop: 8, marginBottom: 10 }}>
          <View style={{ flexDirection: "row", marginBottom: 5 }}>
            <View style={{ width: NUMBER }}>{first ? <Text style={{ ...headline, fontSize: 28, lineHeight: 0.95, marginTop: -8 }}>{q.number}</Text> : null}</View>
            {label ? <Text style={{ width: 20 * k, fontWeight: "bold", ...small }}>{label}</Text> : null}
            <Text style={{ flex: 1, fontWeight: "bold", ...small }}>{text}</Text>
            <Text style={{ width: 58 * k, textAlign: "right", fontWeight: "bold", ...small }}>{`${m.marks} ${markWord(m.marks)}`}</Text>
          </View>
          {m.levels?.length ? (
            <View wrap={false} style={{ marginLeft: NUMBER, backgroundColor: SALMON, paddingHorizontal: 10, paddingVertical: 4, marginBottom: 6 }}>
              {m.levels.map((l, i) => (
                <View key={l.level} style={{ flexDirection: "row", borderTopWidth: i ? 0.4 : 0, borderColor: RULE, paddingVertical: 4 }}>
                  <Text style={{ width: 54 * k, fontWeight: "bold", ...small }}>{l.level}</Text>
                  <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
                  <Text style={{ width: 44 * k, textAlign: "right", fontWeight: "bold", ...small }}>{l.marks}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {m.guidance.map((g, i) => {
            const line = splitCredit(g);
            return (
              <View key={i} style={{ flexDirection: "row", marginLeft: NUMBER, marginBottom: 2.5 }}>
                <Text style={{ flex: 1, ...small, fontWeight: line.denied ? "bold" : "normal" }}>{line.text}</Text>
                <Text style={{ width: 40, textAlign: "right", ...small }}>{line.marks ?? ""}</Text>
              </View>
            );
          })}
          <View style={{ marginLeft: NUMBER }}><Code of={m.listings} k={k} /></View>
        </View>
      )}
      model={(q, text) => (
        <Columns
          title={<View style={{ borderTopWidth: 0.7, borderColor: INK, paddingTop: 7, marginBottom: 6 }}><Text style={{ ...headline, fontSize: 15 * k, lineHeight: 1.1 }}>Model answer</Text></View>}
          titleHeight={15 * k * 1.1 + 14}
          text={text}
          k={k}
          large={c.large}
        />
      )}
    />
  );
}

const page = (k: number) => ({ fontFamily: face("Newsreader"), fontSize: 12 * k, color: INK, paddingHorizontal: SIDE, paddingTop: 36, paddingBottom: 60 });

export const broadsheet: Design = {
  paper: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`${c.subject}: ${c.content.title}`} end />
      <Flow size={12 * c.k} lineHeight={1.36}>
        <Masthead c={c} />
        <Sources c={c} />
        <QuestionFlow
          c={c}
          space={20}
          lead={(q) => <Lead q={q} c={c} />}
          part={(p, q, first) => <Part p={p} q={q} first={first} k={c.k} />}
          tail={(p) => <Tail p={p} k={c.k} />}
        />
      </Flow>
    </Page>
  ),
  scheme: (c) => (
    <Page size="A4" style={page(c.k)}>
      <Foot label={`Mark scheme: ${c.content.title}`} />
      <Flow size={12 * c.k} lineHeight={1.36}>
        <Masthead c={c} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
