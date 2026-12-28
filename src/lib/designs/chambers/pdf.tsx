import { Fragment } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { bulk, A4, Crest, EndMark, Flow, Gap, Hold, Listings, Ruled, Tables, face, fit, NewPage, OpenTogether, schemeEntry, shortPart, markWord, paragraphs, passages, plainLabel, printQuestion, schedule, splitCredit, type Design, type DesignContext, type PrintPart, heldLines } from "../kit";

const INK = "#16211D";
const GREEN = "#17493A";
const HAIR = "#9DB0A8";
const LINE = "#8C9994";
const RAIL = 94;
const LEFT = 54;
const HANG = 30;

const table = (k: number) => ({
  outer: { marginTop: 10, marginBottom: 12 },
  caption: { fontWeight: "bold" as const, fontSize: 11 * k, marginBottom: 5 },
  frame: { borderTopWidth: 1.4, borderBottomWidth: 1.4, borderColor: INK },
  headRow: { borderBottomWidth: 0.6, borderColor: INK },
  headCell: { fontWeight: "bold" as const, fontSize: 10.5 * k, lineHeight: 1.25, paddingVertical: 5, paddingRight: 8 },
  row: { borderBottomWidth: 0.4, borderColor: HAIR },
  lastRow: { borderBottomWidth: 0 },
  cell: { fontSize: 10.5 * k, lineHeight: 1.3, paddingVertical: 4.5, paddingRight: 8 },
});

function Code({ of, k }: { of: Parameters<typeof Listings>[0]["of"]; k: number }) {
  return <Listings of={of} size={8.6 * k} title={{ fontWeight: "bold", fontSize: 11 * k, marginBottom: 5 }} frame={{ borderTopWidth: 1.4, borderBottomWidth: 1.4, borderColor: INK, paddingVertical: 6 }} gutter={{ color: GREEN }} />;
}

function Rail({ children, style }: { children?: React.ReactNode; style?: object }) {
  return <View style={{ width: RAIL, paddingLeft: 15, paddingRight: 20, ...style }}>{children}</View>;
}

function Running({ c, label, end }: { c: DesignContext; label: string; end?: boolean }) {
  return (
    <>
      <View fixed style={{ position: "absolute", top: 0, bottom: 0, right: RAIL, width: 0.8, backgroundColor: HAIR }} />
      <Text fixed style={{ position: "absolute", top: 32, left: LEFT, width: A4.width - LEFT - RAIL - 20, fontSize: 9.5, color: GREEN, maxLines: 1, textOverflow: "ellipsis" }}>{label}</Text>
      <Text fixed style={{ position: "absolute", bottom: 32, left: LEFT, fontSize: 9.5, color: GREEN }}>{c.subject}</Text>
      {end ? <EndMark style={{ bottom: 32, right: RAIL + 20, width: 200, textAlign: "right", fontSize: 9.5, color: GREEN }} /> : null}
      <Text fixed style={{ position: "absolute", bottom: 32, right: 0, width: RAIL, paddingLeft: 15, fontSize: 9.5, color: GREEN }} render={({ pageNumber, totalPages }) => `${pageNumber} of ${totalPages}`} />
    </>
  );
}

function pageStyle(k: number) {
  return { fontFamily: face("Stix"), fontSize: 12 * k, color: INK, paddingLeft: LEFT, paddingTop: 66, paddingBottom: 62 };
}

function Fields({ k }: { k: number }) {
  return (
    <View style={{ flexDirection: "row" }}>
      {["Name", "Class", "Date"].map((label, i) => (
        <View key={label} style={{ flex: i ? 1 : 2.4, marginRight: i === 2 ? 0 : 14 }}>
          <View style={{ height: 26, borderBottomWidth: 0.9, borderColor: INK }} />
          <Text style={{ fontSize: 9.5 * k, marginTop: 3 }}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

function Register({ c }: { c: DesignContext }) {
  const questions = c.content.questions;
  const parts = questions.flatMap((q) => q.parts.map((p) => ({ number: `${q.number}${q.parts.length > 1 ? plainLabel(p.label) : ""}`, marks: p.marks })));
  const rows = questions.length < 4 && parts.length <= 12 ? parts : schedule(c.content);
  const head = { fontSize: 9.5, lineHeight: 1.2, paddingVertical: 4, textAlign: "center" as const };
  const label = { width: 58, fontSize: 9.5, lineHeight: 1.2, paddingVertical: 4 };
  const cell = { flex: 1, borderLeftWidth: 0.5, borderColor: HAIR };
  const groups = Array.from({ length: Math.ceil(rows.length / 12) }, (_, i) => rows.slice(i * 12, i * 12 + 12));
  return groups.map((group, g) => {
    const last = g === groups.length - 1;
    const total = { width: 48, borderLeftWidth: 1.4, borderColor: INK };
    return (
      <View key={g} style={{ borderTopWidth: 1.4, borderBottomWidth: 1.4, borderColor: INK, marginTop: g ? 8 : 0 }}>
        <View style={{ flexDirection: "row", borderBottomWidth: 0.5, borderColor: HAIR }}>
          <Text style={label}>Question</Text>
          {group.map((r) => <Text key={r.number} style={{ ...head, ...cell, fontWeight: "bold" }}>{r.number}</Text>)}
          {last ? <Text style={{ ...head, ...total, fontWeight: "bold" }}>Total</Text> : null}
        </View>
        <View style={{ flexDirection: "row", borderBottomWidth: 0.5, borderColor: HAIR }}>
          <Text style={label}>Out of</Text>
          {group.map((r) => <Text key={r.number} style={{ ...head, ...cell }}>{r.marks}</Text>)}
          {last ? <Text style={{ ...head, ...total }}>{c.content.totalMarks}</Text> : null}
        </View>
        <View style={{ flexDirection: "row", height: 28 }}>
          <Text style={{ ...label, paddingTop: 9 }}>Awarded</Text>
          {group.map((r) => <View key={r.number} style={cell} />)}
          {last ? <View style={total} /> : null}
        </View>
      </View>
    );
  });
}

function Figure({ value, unit }: { value: number; unit: string }) {
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 38, lineHeight: 1, fontWeight: "bold", color: "#FFFFFF" }}>{value}</Text>
      <Text style={{ fontSize: 11, lineHeight: 1.2, marginTop: 5, color: "#FFFFFF" }}>{unit}</Text>
    </View>
  );
}

function Title({ c, heading, kicker }: { c: DesignContext; heading: string; kicker?: string }) {
  return (
    <>
      {kicker ? <Text style={{ fontSize: 15, lineHeight: 1.2, color: GREEN, marginBottom: 7 }}>{kicker}</Text> : null}
      <Text style={{ fontSize: fit(heading, [[34, 38], [60, 32], [90, 26]], 21), lineHeight: 1.08, fontWeight: "bold" }}>{heading}</Text>
      <Text style={{ fontSize: 12.5, lineHeight: 1.3, marginTop: 12 }}>{c.content.unitLabel}</Text>
    </>
  );
}

function Instructions({ c }: { c: DesignContext }) {
  return (
    <View>
      {c.content.instructions.map((line, i) => (
        <Text key={i} style={{ fontSize: 11.5 * c.k, lineHeight: 1.35, marginBottom: 4 }}>{line}</Text>
      ))}
    </View>
  );
}

function CoverPage({ c }: { c: DesignContext }) {
  return (
    <Page size="A4" style={{ ...pageStyle(1), paddingRight: RAIL + 30, paddingTop: 54, paddingBottom: 54 }}>
      <View style={{ position: "absolute", top: 0, bottom: 0, right: 0, width: RAIL, backgroundColor: GREEN }} />
      <View style={{ position: "absolute", bottom: 38, right: 0, width: RAIL, paddingLeft: 15 }}>
        <Figure value={c.content.totalMarks} unit={markWord(c.content.totalMarks)} />
        <Figure value={c.content.minutes} unit="minutes" />
      </View>
      <View style={{ minHeight: 54, flexDirection: "row", alignItems: "center" }}>
        {c.crest ? <View style={{ marginRight: 12 }}><Crest src={c.crest} size={50} /></View> : null}
        <Text style={{ fontSize: 13, fontWeight: "bold", flex: 1 }}>{c.school ?? ""}</Text>
      </View>
      <View style={{ marginTop: 96 }}>
        <Title c={c} heading={c.content.title} kicker={c.subject} />
      </View>
      <View style={{ marginTop: 34 }}>
        <Fields k={1} />
      </View>
      <View style={{ flexGrow: 1 }} />
      <View style={{ marginBottom: 26 }}>
        <Instructions c={c} />
      </View>
      <Register c={c} />
    </Page>
  );
}

function CompactHead({ c, heading, scheme }: { c: DesignContext; heading: string; scheme?: boolean }) {
  return (
    <View style={{ flexDirection: "row", marginTop: -66, marginBottom: 14 }}>
      <View style={{ flex: 1, paddingRight: 24, paddingTop: 44, paddingBottom: 4 }}>
        {c.school || c.crest ? (
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 14 }}>
            {c.crest ? <View style={{ marginRight: 10 }}><Crest src={c.crest} size={36} /></View> : null}
            <Text style={{ fontSize: 11, fontWeight: "bold", flex: 1 }}>{c.school ?? ""}</Text>
          </View>
        ) : null}
        <Text style={{ fontSize: 13, lineHeight: 1.2, color: GREEN, marginBottom: 6 }}>{scheme ? `${c.subject} mark scheme` : c.subject}</Text>
        <Text style={{ fontSize: fit(heading, [[40, 27], [80, 22]], 18), lineHeight: 1.1, fontWeight: "bold" }}>{heading}</Text>
        <Text style={{ fontSize: 11, lineHeight: 1.3, marginTop: 7, marginBottom: scheme ? 0 : 6 }}>{c.content.unitLabel}</Text>
        {scheme ? null : <Fields k={1} />}
        {scheme ? null : <View style={{ marginTop: 14 }}><Instructions c={c} /></View>}
      </View>
      <View style={{ width: RAIL, backgroundColor: GREEN, paddingLeft: 15, paddingTop: 44 }}>
        <Figure value={c.content.totalMarks} unit={markWord(c.content.totalMarks)} />
        <Figure value={c.content.minutes} unit="minutes" />
      </View>
    </View>
  );
}

function Sources({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.caseStudies.map((cs, i) => {
    let count = 0;
    return (
      <Fragment key={i}>
        <View style={{ marginRight: RAIL + 20 }}>
          <Text style={{ fontSize: 19 * k, lineHeight: 1.15, fontWeight: "bold", marginBottom: 10, marginLeft: HANG }} minPresenceAhead={80}>{cs.title}</Text>
          {cs.body.flatMap(passages).map((p, j) => {
            count += 1;
            return (
              <View key={j} style={{ flexDirection: "row", marginTop: j ? 8 : 0 }}>
                <Text style={{ width: HANG, fontSize: 9.5 * k, lineHeight: 1.75, color: GREEN }}>{count}</Text>
                <Text style={{ flex: 1 }} orphans={2} widows={2}>{p}</Text>
              </View>
            );
          })}
          <View style={{ marginLeft: HANG }}>
            <Tables of={cs} look={table(k)} columns={c.large ? 4 : 5} />
          </View>
        </View>
        <Gap size={26} />
      </Fragment>
    );
  });
}

function MarkBox({ marks, k }: { marks: number; k: number }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center" }}>
      <View style={{ width: 27, height: 24, borderWidth: 0.9, borderColor: INK, marginRight: 6 }} />
      <Text style={{ fontSize: Math.min(12 * k, 14), lineHeight: 1.2, fontWeight: "bold" }}>{`/ ${marks}`}</Text>
    </View>
  );
}

const HELD = 3;

function PartTail({ p, k }: { p: PrintPart; k: number }) {
  return <Ruled n={p.lines - heldLines(p.lines, HELD)} height={24 * k} color={LINE} style={{ marginLeft: HANG, marginRight: RAIL + 20 }} />;
}

function Part({ p, number, first, k }: { p: PrintPart; number: number; first: boolean; k: number }) {
  return (
      <Hold when={shortPart(p)} style={{ marginTop: first ? 0 : 15 }}>
        <View style={{ flexDirection: "row" }}>
          <View style={{ width: HANG }}>
            {first ? <Text style={{ fontSize: 17 * k, lineHeight: 1, fontWeight: "bold" }}>{number}</Text> : null}
          </View>
          {p.label ? <Text style={{ width: 24 * k, fontWeight: "bold" }}>{p.label}</Text> : null}
          <View style={{ flex: 1, paddingRight: 20 }}>
            <Text>{p.ask}</Text>
            {p.options.map((o) => (
              <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 7 }}>
                <View style={{ width: 13, height: 13, borderWidth: 0.9, borderColor: INK, marginRight: 9 }} />
                <Text style={{ width: 18 * k, fontWeight: "bold" }}>{o.letter}</Text>
                <Text style={{ flex: 1 }}>{o.text}</Text>
              </View>
            ))}
          </View>
          <Rail><MarkBox marks={p.marks} k={k} /></Rail>
        </View>
        <Ruled n={heldLines(p.lines, HELD)} height={24 * k} color={LINE} style={{ marginLeft: HANG, marginRight: RAIL + 20 }} />
      </Hold>
  );
}

function Questions({ c }: { c: DesignContext }) {
  const k = c.k;
  return (
    <>
      {c.content.questions.map(printQuestion).map((q) => {
        const lead = Boolean(q.stem || q.hasExtras);
        return (
          <Fragment key={q.number}>
            {q.newPage ? <NewPage /> : null}
            <OpenTogether q={q} lead={lead ? (
              <View style={{ marginBottom: 12 }}>
                <View style={{ flexDirection: "row" }}>
                  <Text style={{ width: HANG, fontSize: 17 * k, lineHeight: 1, fontWeight: "bold" }}>{q.number}</Text>
                  <Text style={{ flex: 1, paddingRight: RAIL + 20 }}>{q.stem ?? ""}</Text>
                </View>
                <View style={{ marginLeft: HANG, marginRight: RAIL + 20 }}>
                  <Tables of={q.source} look={table(k)} columns={c.large ? 4 : 5} />
                  <Code of={q.source.listings} k={k} />
                </View>
              </View>
            ) : null}>
              <Part p={q.parts[0]} number={q.number} first={!lead} k={k} />
            </OpenTogether>
            <PartTail p={q.parts[0]} k={k} />
            {q.parts.slice(1).map((p, i) => (
              <Fragment key={i}>
                <Part p={p} number={q.number} first={false} k={k} />
                <PartTail p={p} k={k} />
              </Fragment>
            ))}
            <Gap size={24} />
          </Fragment>
        );
      })}
    </>
  );
}

function Scheme({ c }: { c: DesignContext }) {
  const k = c.k;
  return c.content.questions.map((q) => (
    <View key={q.number} style={{ marginBottom: 22 }}>
      {q.markScheme.map((m, i) => (
        <View key={i} wrap={!schemeEntry(q, m).held} style={{ marginTop: i ? 16 : 0 }}>
          <View style={{ flexDirection: "row", marginBottom: 6 }} minPresenceAhead={50}>
            <Text style={{ width: HANG + 8, fontSize: 14 * k, lineHeight: 1.15, fontWeight: "bold" }}>{`${q.number}${q.parts.length > 1 ? plainLabel(m.label) : ""}`}</Text>
            <Text style={{ flex: 1, paddingRight: 20, fontWeight: "bold", fontSize: 11.5 * k }}>{schemeEntry(q, m).text}</Text>
            <Rail><Text style={{ fontWeight: "bold" }}>{`${m.marks} ${markWord(m.marks)}`}</Text></Rail>
          </View>
          {m.levels?.length ? (
            <View style={{ marginLeft: HANG + 8, borderTopWidth: 1.4, borderColor: INK, marginBottom: 8, marginRight: 20 }}>
              {m.levels.map((l) => (
                <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", borderBottomWidth: 0.4, borderColor: HAIR, paddingVertical: 5 }}>
                  <Text style={{ width: 54 * k, fontSize: 11 * k, fontWeight: "bold" }}>{l.level}</Text>
                  <Text style={{ flex: 1, fontSize: 11 * k, paddingRight: 20 }}>{l.descriptor}</Text>
                  <Text style={{ width: RAIL - 20, paddingLeft: 15, fontSize: 11 * k, fontWeight: "bold", color: GREEN }}>{l.marks}</Text>
                </View>
              ))}
            </View>
          ) : null}
          {m.guidance.map((g, j) => {
            const line = splitCredit(g);
            return (
              <View key={j} style={{ flexDirection: "row", marginBottom: 3.5 }}>
                <Text style={{ flex: 1, marginLeft: HANG + 8, paddingRight: 20, fontSize: 11.5 * k, color: line.denied ? GREEN : INK }}>{line.text}</Text>
                <Rail>{line.marks !== undefined ? <Text style={{ fontWeight: "bold", color: GREEN, fontSize: 11.5 * k }}>{line.marks}</Text> : null}</Rail>
              </View>
            );
          })}
          <View style={{ marginLeft: HANG + 8, marginRight: RAIL + 20 }}><Code of={m.listings} k={k} /></View>
        </View>
      ))}
      {q.modelAnswer ? (
        <View style={{ marginLeft: HANG + 8, marginRight: RAIL + 20, marginTop: 10, borderTopWidth: 0.6, borderBottomWidth: 0.6, borderColor: GREEN, paddingVertical: 8 }}>
          <Text style={{ fontWeight: "bold", color: GREEN, marginBottom: 4 }} minPresenceAhead={40}>Model answer</Text>
          {paragraphs(q.modelAnswer).map((p, i) => <Text key={i} style={{ fontSize: 11.5 * k, marginBottom: 5 }}>{p}</Text>)}
        </View>
      ) : null}
    </View>
  ));
}

export const chambers: Design = {
  paper: (c) => {
    const compact = c.content.totalMarks <= 20 && c.content.questions.length <= 8;
    const apart = !compact && c.content.caseStudies.length > 0 && c.apart;
    const flow = (
      <Page size="A4" id={apart ? "sources" : "questions"} style={pageStyle(c.k)}>
        <Running c={c} label={compact ? "" : c.content.title} end={!apart} />
        <Flow size={12 * c.k} lineHeight={1.38}>
          {compact ? <CompactHead c={c} heading={c.content.title} /> : null}
          <Sources c={c} />
          {!apart ? <Questions c={c} /> : null}
        </Flow>
      </Page>
    );
    return (
      <>
        {compact ? null : <CoverPage c={c} />}
        {flow}
        {apart ? (
          <Page size="A4" style={pageStyle(c.k)}>
            <Running c={c} label={c.content.title} end />
            <Flow size={12 * c.k} lineHeight={1.38}><Questions c={c} /></Flow>
          </Page>
        ) : null}
      </>
    );
  },
  scheme: (c) => (
    <Page size="A4" style={pageStyle(c.k)}>
      <Running c={c} label="" />
      <Flow size={12 * c.k} lineHeight={1.38}>
        <CompactHead c={c} heading={c.content.title} scheme />
        <Scheme c={c} />
      </Flow>
    </Page>
  ),
};
