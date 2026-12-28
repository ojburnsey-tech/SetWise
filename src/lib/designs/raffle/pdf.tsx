import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { A4, Crest, EndMark, bulk, clip, Flow, Listings, Ruled, Tables, face, fit, holdsLead, leadRoom, NeedsRoom, NewPage, markWord, paragraphs, passages, plainLabel, printQuestion, schemeEntry, splitCredit, type Design, type DesignContext, type PrintPart, type PrintQuestion, leadHeight, openingHeight } from "../kit";
import { figuresOf } from "@/lib/figures";

const INK = "#171114";
const PINK = "#D4145F";
const BLUSH = "#FCE3EC";
const LINE = "#B98A9B";
const SIDE = 26;
const GAP = 12;
const STUB = 62;

const bowlby = { fontFamily: face("Bowlby") };

const table = (k: number) => ({
  outer: { marginTop: 7, marginBottom: 7 },
  caption: { fontWeight: "bold" as const, fontSize: 9 * k, marginBottom: 3 },
  frame: { borderRadius: 5, borderWidth: 1.4, borderColor: PINK },
  headRow: { backgroundColor: BLUSH },
  headCell: { fontWeight: "bold" as const, fontSize: 9 * k, lineHeight: 1.3, paddingVertical: 4, paddingHorizontal: 7 },
  row: { borderTopWidth: 0.8, borderColor: PINK },
  cell: { fontSize: 9.4 * k, lineHeight: 1.3, paddingVertical: 4, paddingHorizontal: 7 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ fontWeight: "bold", fontSize: 9 * k, marginBottom: 3 }} frame={{ backgroundColor: BLUSH, borderRadius: 5, paddingVertical: 6 }} gutter={{ color: PINK }} />;
}

function Notch({ at, x }: { at: "top" | "bottom"; x: number }) {
  return (
    <View style={{ position: "absolute", left: x - 7, [at]: -7.4, width: 14, height: 14 }}>
      <View style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 1.4, borderColor: PINK, backgroundColor: "#FFFFFF" }} />
      <View style={{ position: "absolute", left: -2, [at]: -1, width: 18, height: 7, backgroundColor: "#FFFFFF" }} />
    </View>
  );
}

function Ticket({ number, letter, foot, children, style, wrap = false, solid = true }: { number: string; letter?: string; foot?: string; children: React.ReactNode; style?: object; wrap?: boolean; solid?: boolean }) {
  const on = solid ? "#FFFFFF" : PINK;
  return (
    <View wrap={wrap} style={{ borderWidth: 1.4, borderColor: PINK, borderRadius: 9, flexDirection: "row", backgroundColor: "#FFFFFF", ...style }}>
      <View style={{ width: STUB, backgroundColor: solid ? PINK : BLUSH, borderTopLeftRadius: 7.4, borderBottomLeftRadius: 7.4, paddingTop: 11, paddingBottom: 9, alignItems: "center", justifyContent: "space-between" }}>
        <View style={{ flexDirection: "row", alignItems: "flex-end" }}>
          <Text style={{ ...bowlby, fontSize: number.length > 1 ? 23 : 29, lineHeight: 1, color: on }}>{number}</Text>
          {letter ? <Text style={{ ...bowlby, fontSize: 17, lineHeight: 1.05, color: on, marginLeft: 1 }}>{letter}</Text> : null}
        </View>
        {foot ? <Text style={{ fontWeight: "bold", fontSize: 9.4, lineHeight: 1.2, color: solid ? "#FFFFFF" : INK, marginTop: 10 }}>{foot}</Text> : null}
      </View>
      <View style={{ borderLeftWidth: 1.6, borderColor: solid ? "#FFFFFF" : PINK, borderStyle: "dashed", marginLeft: -1.6 }} />
      <View style={{ flex: 1, paddingHorizontal: 14, paddingTop: 11, paddingBottom: 13 }}>{children}</View>
      <Notch at="top" x={STUB} />
      <Notch at="bottom" x={STUB} />
    </View>
  );
}

type Slip = { key: string; wide: boolean; room?: number; newPage?: boolean; node: (style: object) => React.ReactNode };

function lay(slips: Slip[], columns: number, width: number) {
  const rows: Slip[][] = [];
  for (const slip of slips) {
    const last = rows.at(-1);
    if (!slip.newPage && !slip.wide && last && !last[0].wide && last.length < columns) last.push(slip);
    else rows.push([slip]);
  }
  const half = (width - GAP * (columns - 1)) / columns;
  return rows.map((row) =>
    row[0].wide ? (
      <Fragment key={row[0].key}>
        {row[0].newPage ? <NewPage /> : null}
        <NeedsRoom height={row[0].room ?? 110} />
        <View style={{ marginBottom: GAP }}>{row[0].node({ width })}</View>
      </Fragment>
    ) : (
      <Fragment key={row[0].key}>
        {row[0].newPage ? <NewPage /> : null}
        <View wrap={false} style={{ flexDirection: "row", alignItems: "stretch", marginBottom: GAP }}>
          {row.map((slip, i) => <View key={slip.key} style={{ marginLeft: i ? GAP : 0, flexDirection: "row" }}>{slip.node({ width: row.length === 1 && columns > 1 ? width : half })}</View>)}
        </View>
      </Fragment>
    ),
  );
}

function Answer({ p, k, half }: { p: PrintPart; k: number; half: boolean }) {
  const short = p.options.every((o) => o.text.length < (half ? 17 : 40));
  return (
    <>
      <Text>{p.ask}</Text>
      {p.options.length ? (
        <View style={{ flexDirection: "row", flexWrap: "wrap", marginTop: 3 }}>
          {p.options.map((o) => (
            <View key={o.letter} style={{ width: short && k === 1 ? "50%" : "100%", flexDirection: "row", alignItems: "center", marginTop: 6, paddingRight: 8 }}>
              <View style={{ width: 20 * k, height: 20 * k, borderRadius: 5, borderWidth: 1.4, borderColor: PINK, marginRight: 8, justifyContent: "center" }}>
                <Text style={{ fontWeight: "bold", fontSize: 9.4 * k, lineHeight: 1.1, textAlign: "center", color: PINK }}>{o.letter}</Text>
              </View>
              <Text style={{ flex: 1 }}>{o.text}</Text>
            </View>
          ))}
        </View>
      ) : null}
      <Ruled n={p.lines} height={23 * k} color={LINE} weight={0.9} />
    </>
  );
}

const PAGE = 480;

function openingRoom(q: PrintQuestion, k: number) {
  const [p] = q.parts;
  const lead = leadHeight(q) * (figuresOf(q.source).length ? 0.8 : 1) + 30;
  const whole = lead + openingHeight(q) + Math.max(0, p.lines - 3) * 23 * k + 40;
  return whole <= PAGE ? whole : leadRoom(q, 110);
}

function questionSlips(c: DesignContext, columns: number): Slip[] {
  const k = c.k;
  return c.content.questions.map(printQuestion).flatMap((q) => {
    const slips: Slip[] = [];
    if (q.stem || q.hasExtras) {
      slips.push({
        key: `${q.number}-lead`,
        wide: true,
        room: openingRoom(q, k),
        node: (style) => (
          <Ticket number={`${q.number}`} solid={false} style={style} wrap={!holdsLead(q)}>
            {q.stem ? <Text>{q.stem}</Text> : null}
            <Tables of={q.source} look={table(k)} columns={columns === 1 ? 4 : 8} shrink={0.75} />
            <Code of={q.source.listings} k={k} />
          </Ticket>
        ),
      });
    }
    for (const p of q.parts) {
      const wide = columns === 1 || p.lines > 7 || bulk(p.ask) > 280 || p.options.some((o) => o.text.length > 80);
      slips.push({
        key: `${q.number}${p.label}`,
        wide,
        node: (style) => (
          <Ticket number={`${q.number}`} letter={plainLabel(p.label)} foot={`${p.marks} ${markWord(p.marks)}`} style={style} wrap={p.lines > 14 || bulk(p.ask) > 900}>
            <Answer p={p} k={k} half={!wide} />
          </Ticket>
        ),
      });
    }
    slips[0].newPage = q.newPage;
    return slips;
  });
}

function schemeSlips(c: DesignContext, columns: number): Slip[] {
  const k = c.k;
  return c.content.questions.flatMap((q) => {
    const slips: Slip[] = q.markScheme.map((m, i) => {
      const { text, held } = schemeEntry(q, m);
      const size = bulk(text) + bulk(m.guidance.join("\n")) + (m.listings?.length ?? 0) * 400;
      const wide = columns === 1 || Boolean(m.levels?.length) || size > 620;
      return {
        key: `${q.number}-${i}`,
        wide,
        node: (style: object) => (
          <Ticket number={`${q.number}`} letter={q.parts.length > 1 ? plainLabel(m.label) : undefined} foot={`${m.marks} ${markWord(m.marks)}`} style={style} solid={false} wrap={!held}>
            <Text style={{ fontWeight: "bold", fontSize: 9.4 * k, marginBottom: 5 }}>{text}</Text>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", borderTopWidth: 0.8, borderColor: PINK, paddingVertical: 4 }}>
                <Text style={{ width: 60 * k, fontWeight: "bold", fontSize: 9.4 * k }}>{l.level}</Text>
                <Text style={{ width: 44 * k, fontWeight: "bold", color: PINK, fontSize: 9.4 * k }}>{l.marks}</Text>
                <Text style={{ flex: 1, fontSize: 9.4 * k }}>{l.descriptor}</Text>
              </View>
            ))}
            {m.guidance.map((g, j) => {
              const line = splitCredit(g);
              return (
                <View key={j} style={{ flexDirection: "row", marginTop: 3 }}>
                  <View style={{ width: 20 * k }}>
                    {line.marks !== undefined ? <Text style={{ ...bowlby, color: PINK, fontSize: 10.5 * k, lineHeight: 1.4 }}>{line.marks}</Text> : null}
                  </View>
                  <Text style={{ flex: 1, fontSize: 9.6 * k, fontWeight: line.denied ? "bold" : "normal" }}>{line.text}</Text>
                </View>
              );
            })}
            <Code of={m.listings} k={k} />
          </Ticket>
        ),
      };
    });
    if (q.modelAnswer) {
      const text = q.modelAnswer;
      slips.push({
        key: `${q.number}-model`,
        wide: columns === 1 || bulk(text) > 420,
        node: (style) => (
          <Ticket number={`${q.number}`} foot="Model" style={style} wrap={bulk(text) > 1800}>
            {paragraphs(text).map((p, i) => <Text key={i} style={{ fontSize: 9.6 * k, marginBottom: 4 }}>{p}</Text>)}
          </Ticket>
        ),
      });
    }
    return slips;
  });
}

function Masthead({ c, width, scheme }: { c: DesignContext; width: number; scheme?: boolean }) {
  const title = c.content.title;
  const narrow = width < 600;
  return (
    <View style={{ width, marginBottom: 12 }}>
      <View style={{ flexDirection: "row", backgroundColor: PINK, borderRadius: 11 }}>
        <View style={{ flex: 1, paddingLeft: 20, paddingRight: 16, paddingTop: 15, paddingBottom: 15, justifyContent: "center" }}>
          <Text style={{ ...bowlby, color: "#FFFFFF", fontSize: fit(title, narrow ? [[22, 27], [46, 21]] : [[34, 34], [60, 27], [90, 21]], 17), lineHeight: 1.1 }}>{title}</Text>
          <Text style={{ color: "#FFFFFF", fontSize: 10, lineHeight: 1.35, marginTop: 7 }}>{`${c.subject}${scheme ? " mark scheme" : ""}. ${c.content.unitLabel}`}</Text>
        </View>
        {c.crest ? <View style={{ justifyContent: "center", paddingRight: 14 }}><View style={{ backgroundColor: "#FFFFFF", borderRadius: 6, padding: 5 }}><Crest src={c.crest} size={40} /></View></View> : null}
        <View style={{ borderLeftWidth: 2, borderColor: "#FFFFFF", borderStyle: "dashed" }} />
        <View style={{ width: 138, alignItems: "center", justifyContent: "center", paddingVertical: 12 }}>
          <View style={{ width: 106, height: 40, backgroundColor: "#FFFFFF", borderRadius: 7, justifyContent: "center", paddingRight: 10 }}>
            <Text style={{ ...bowlby, color: PINK, fontSize: 19, lineHeight: 1.1, textAlign: scheme ? "center" : "right", paddingLeft: scheme ? 10 : 0 }}>{scheme ? c.content.totalMarks : `/ ${c.content.totalMarks}`}</Text>
          </View>
          <Text style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 10, lineHeight: 1.2, marginTop: 6 }}>{scheme ? "marks" : `${c.content.minutes} minutes`}</Text>
        </View>
        {(["top", "bottom"] as const).map((at) => <View key={at} style={{ position: "absolute", right: 131, [at]: -8, width: 16, height: 16, borderRadius: 8, backgroundColor: "#FFFFFF" }} />)}
      </View>
      {scheme ? null : (
        <View style={{ flexDirection: narrow ? "column" : "row", alignItems: narrow ? undefined : "flex-end", marginTop: 8 }}>
          <View style={{ flex: narrow ? undefined : 1.25, flexDirection: "row" }}>
            {[["Name", 2.2], ["Class", 1]].map(([label, flex], i) => (
              <View key={label} style={{ flex: flex as number, flexDirection: "row", alignItems: "flex-end", marginLeft: i ? 12 : 0, height: 24 }}>
                <Text style={{ fontWeight: "bold", fontSize: 10, lineHeight: 1.2, marginRight: 6 }}>{label}</Text>
                <View style={{ flex: 1, height: 18, borderBottomWidth: 1.2, borderColor: INK }} />
              </View>
            ))}
          </View>
          <View style={{ flex: narrow ? undefined : 1, marginLeft: narrow ? 0 : 22, marginTop: narrow ? 10 : 0 }}>
            {c.content.instructions.map((t, i) => <Text key={i} style={{ fontSize: 9.4 * c.k, lineHeight: 1.4 }}>{t}</Text>)}
            {c.school ? <Text style={{ fontSize: 9.4, lineHeight: 1.4, fontWeight: "bold" }}>{c.school}</Text> : null}
          </View>
        </View>
      )}
    </View>
  );
}

function sourceSlips(c: DesignContext): Slip[] {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => ({
    key: `source-${i}`,
    wide: true,
    node: (style) => (
      <View style={{ backgroundColor: BLUSH, borderRadius: 9, paddingHorizontal: 18, paddingTop: 13, paddingBottom: 8, ...style }}>
        <Text style={{ ...bowlby, fontSize: 14 * k, lineHeight: 1.2, color: PINK, marginBottom: 6 }} minPresenceAhead={50}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => <Text key={j} style={{ marginTop: j ? 6 : 0 }}>{p}</Text>)}
        <Tables of={cs} look={table(k)} columns={c.large ? 4 : 8} />
      </View>
    ),
  }));
}

function Shell({ c, scheme }: { c: DesignContext; scheme?: boolean }) {
  const columns = c.large ? 1 : 2;
  const width = (c.large ? A4.width : A4.height) - SIDE * 2;
  const slips = scheme ? schemeSlips(c, columns) : [...sourceSlips(c), ...questionSlips(c, columns)];
  return (
    <Page size="A4" orientation={c.large ? "portrait" : "landscape"} style={{ fontFamily: face("Lexend"), fontSize: 10.4 * c.k, color: INK, paddingHorizontal: SIDE, paddingTop: 26, paddingBottom: 40 }}>
      <Flow size={10.4 * c.k} lineHeight={1.42}>
        <Masthead c={c} width={width} scheme={scheme} />
        {lay(slips, columns, width)}
      </Flow>
      {scheme ? null : <EndMark style={{ left: SIDE, width, bottom: 18, textAlign: "center", fontSize: 8.4 }} />}
      <View fixed style={{ position: "absolute", left: SIDE, right: SIDE, bottom: 18, flexDirection: "row", justifyContent: "space-between" }}>
        <Text style={{ fontSize: 8.4 }}>{clip(scheme ? `Mark scheme: ${c.content.title}` : c.content.title, c.large ? 44 : 80)}</Text>
        <Text style={{ fontSize: 8.4, fontWeight: "bold" }} render={({ pageNumber, totalPages }) => `${pageNumber} / ${totalPages}`} />
      </View>
    </Page>
  );
}

export const raffle: Design = {
  paper: (c) => <Shell c={c} />,
  scheme: (c) => <Shell c={c} scheme />,
};
