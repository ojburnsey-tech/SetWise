import { Fragment, type ReactNode } from "react";
import { Page, StyleSheet, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { FRAME, Frame, Heading, RailHeading, RailMark, railWidth, INK, type Type } from "./frame";
import { FigureViews } from "@/lib/figures/print";
import { EndMark, Gap, NeedsRoom, NewPage, Ruled, bulk, clip, columnWeights, leadHeight, narrowEnough, numberColumns, openingHeight, paragraphs, passages, printQuestion, schemeEntry, splitCredit, type PrintPart, type PrintQuestion } from "@/lib/designs/kit";
import { asParagraph, marksBeside, tableShare, withCommas } from "@/lib/papers/unit";
import { answerRoom, spaceHeight, takeSpace, type AnswerRoom } from "@/lib/papers/space";
import { footLine, codeLines, listingTitle, partTotal, printTables, type Exhibits, type Listing } from "@/lib/papers/types";
import { MINIMAL, type TemplateStyle } from "@/lib/templates";
import type { PdfOptions } from "./pdf";
import { isSubheading } from "@/lib/papers/subheading";

export type Setting = { tight: number; apart: boolean; trim: number };

const LINE_HEIGHT = [23, 21.5, 20];
const LEADING = [1.42, 1.36, 1.3];
const EASE = [1, 0.8, 0.65];
const MOST_HELD = 470;
const PAGE_ROOM = 600;
const LOOSE = 3;

const FAMILY: Partial<Record<TemplateStyle["bodyFont"], string>> = { Helvetica: "LiberationSans", "Times-Roman": "LiberationSerif" };

export function makeStyles(o: PdfOptions, tight = 0) {
  const s = o.enlarged ? 16 / 11 : 1;
  const ease = EASE[tight];
  const stack = (font: TemplateStyle["bodyFont"]) => [FAMILY[font] ?? font, "Symbols"];
  const house = o.style.id === MINIMAL.id;
  const body = house ? ["Barlow", "Symbols"] : stack(o.style.bodyFont);
  const head = { fontFamily: house ? ["BarlowCondensed", "Symbols"] : stack(o.style.headingFont), fontWeight: house ? "bold" : o.style.headingWeight } as const;
  const strong = { fontFamily: body, fontWeight: "bold" } as const;
  const accent = o.style.accent;
  const cell = { borderRightWidth: 0.9, borderBottomWidth: 0.9, borderColor: INK, paddingTop: 4.5, paddingBottom: 3.5, paddingHorizontal: 6, fontSize: 10 * s, lineHeight: 1.25 } as const;
  const type: Type = { scale: s, body: { fontFamily: body }, strong, head, narrow: house, accent };
  return {
    type,
    note: o.footnote,
    scale: s,
    ease,
    leading: LEADING[tight],
    lineHeight: LINE_HEIGHT[tight] * s,
    number: 24 * s,
    label: 25 * s,
    marks: 36 * s,
    strong,
    ...StyleSheet.create({
      page: { paddingTop: FRAME.edge + FRAME.pad + 2, paddingBottom: FRAME.foot + 12, paddingLeft: FRAME.edge + FRAME.pad, paddingRight: FRAME.edge + railWidth(s) + FRAME.gutter, fontFamily: body, fontSize: 11 * s, color: INK },
      flow: { fontSize: 11 * s, lineHeight: LEADING[tight] },
      point: { flexDirection: "row", marginBottom: 2 },
      dot: { width: 12 * s },
      sourceTitle: { ...head, fontSize: (house ? 16 : 13) * s, lineHeight: 1.25, marginBottom: 6, color: accent },
      para: { marginBottom: 7 * ease },
      subheading: { ...strong, marginTop: 4 * ease, marginBottom: 4 * ease },
      caption: { ...strong, fontSize: 10 * s, lineHeight: 1.3, marginBottom: 5 },
      table: { borderTopWidth: 0.9, borderLeftWidth: 0.9, borderColor: INK, marginBottom: 10 },
      row: { flexDirection: "row" },
      open: { borderTopWidth: 1.1, borderColor: INK, marginBottom: 10 },
      openHead: { flexDirection: "row", borderBottomWidth: 1.1, borderColor: INK },
      openRow: { flexDirection: "row", borderBottomWidth: 0.6, borderColor: "#8A8F98" },
      openCell: { ...cell, borderRightWidth: 0, borderBottomWidth: 0 },
      openHeadCell: { ...cell, ...strong, borderRightWidth: 0, borderBottomWidth: 0 },
      cell,
      headCell: { ...cell, ...strong },
      footer: { position: "absolute", left: FRAME.edge, right: FRAME.edge, fontSize: 8 * s, color: "#4A4F58" },
      listing: { borderWidth: 0.6, borderColor: "#999999", padding: 7, marginBottom: 8 },
      code: { fontFamily: "Code", fontSize: 8.5 * s, lineHeight: 1.35 },
      small: { fontSize: 10 * s, lineHeight: LEADING[tight] - 0.04 },
      level: { flexDirection: "row", borderBottomWidth: 0.5, borderColor: "#8A8F98", paddingVertical: 4 },
      levelHead: { flexDirection: "row", borderBottomWidth: 0.9, borderColor: INK, paddingBottom: 3 },
      model: { padding: 9, paddingBottom: 5, backgroundColor: "#F1F2F4" },
    }),
  };
}

type S = ReturnType<typeof makeStyles>;

const TURN = "[Turn over";

function Footer({ s, label, more }: { s: S; label: string; more?: boolean }) {
  const line = { ...s.footer, ...s.strong, bottom: 37, textAlign: "right", color: INK } as const;
  return (
    <>
      <Frame t={s.type} total={more !== undefined} />
      {more === undefined ? null : <EndMark style={line} turn={TURN}>{more ? TURN : "End of questions"}</EndMark>}
      <Text fixed style={{ ...s.footer, bottom: 37, right: FRAME.edge + 100 * s.scale }}>{clip(label, s.scale > 1 ? 52 : 90)}</Text>
      <Text fixed style={{ ...s.footer, bottom: 37 - 11 * s.scale }}>{footLine(s.note)}</Text>
      <Text fixed style={{ ...s.footer, bottom: 37 - 11 * s.scale, left: undefined, width: 100 * s.scale, textAlign: "right" }} render={({ pageNumber, totalPages }) => `Page ${pageNumber} of ${totalPages}`} />
    </>
  );
}

function Points({ of, s }: { of: string[]; s: S }) {
  return of.map((t, i) => (
    <View key={i} style={s.point}>
      <Text style={s.dot}>•</Text>
      <Text style={{ flex: 1 }}>{t}</Text>
    </View>
  ));
}

const DOTS = "#777C85";
const BULLET = /^\s*•\s+/;

function Wording({ text, s }: { text: string; s: S }) {
  const lines = text.split("\n");
  if (!lines.some((line) => BULLET.test(line)) || takeSpace(text).placed) return <Text>{text}</Text>;
  const blocks = lines.reduce<{ point: boolean; text: string }[]>((out, line) => {
    const point = BULLET.test(line);
    const last = out.at(-1);
    if (!point && last && !last.point) last.text += `\n${line}`;
    else out.push({ point, text: line.replace(BULLET, "") });
    return out;
  }, []);
  return blocks.map((block, i) => (block.point ? <Points key={i} of={[block.text]} s={s} /> : <Text key={i} style={{ marginBottom: 2 }}>{block.text}</Text>));
}

function Tables({ of, s, columns }: { of: Exhibits; s: S; columns: number }) {
  const limit = columns >= 5 && narrowEnough(of, 74) ? 8 : columns;
  return (
    <>
      {printTables(of, limit).map((table, index) => {
        const weights = columnWeights(table);
        const figures = numberColumns(table);
        const blank = table.rows.some((row) => row.some((cell) => !cell.trim()));
        const place = (i: number) => ({ flexGrow: weights[i], flexShrink: 1, flexBasis: 0, textAlign: figures[i] ? (blank ? "center" as const : "right" as const) : "left" as const });
        return (
          <View key={index} wrap={table.rows.length > 12}>
            <NeedsRoom height={90} />
            {table.caption ? <Text style={s.caption}>{table.caption}</Text> : null}
            <View style={blank ? s.table : { ...s.open, width: `${Math.round(tableShare(table, s.scale) * 100)}%` }}>
              {table.columns.some(Boolean) ? (
                <View wrap={false} style={blank ? s.row : s.openHead}>
                  {table.columns.map((head, i) => <Text key={i} style={{ ...(blank ? s.headCell : s.openHeadCell), ...place(i) }}>{head}</Text>)}
                </View>
              ) : null}
              {table.rows.map((row, r) => (
                <View key={r} wrap={false} style={blank ? { ...s.row, minHeight: 24 * s.scale } : s.openRow}>
                  {table.columns.map((_, i) => <Text key={i} style={{ ...(blank ? s.cell : s.openCell), ...place(i) }}>{withCommas(row[i] ?? "")}</Text>)}
                </View>
              ))}
            </View>
          </View>
        );
      })}
      <FigureViews of={of} caption={s.caption} size={Number(s.cell.fontSize)} />
    </>
  );
}

function Listings({ of, s }: { of?: Listing[]; s: S }) {
  return (of ?? []).map((listing, index) => (
    <View key={index} wrap={codeLines(listing).length > 30} style={{ marginTop: 4 }}>
      <Text style={s.caption} minPresenceAhead={40}>{listingTitle(listing)}</Text>
      <View style={s.listing}>
        {codeLines(listing).map((line, k) => <Text key={k} style={s.code}>{line}</Text>)}
      </View>
    </View>
  ));
}

function Choices({ p, s }: { p: PrintPart; s: S }) {
  const size = 10 * s.scale;
  return p.options.map((option) => (
    <View key={option.letter} style={{ flexDirection: "row", marginTop: 5 }}>
      <View style={{ width: size, height: size, borderWidth: 0.9, borderColor: INK, marginTop: 2.5 * s.scale }} />
      <Text style={{ ...s.strong, width: 22 * s.scale, paddingLeft: 8 }}>{option.letter}</Text>
      <Text style={{ flex: 1, paddingLeft: 6 }}>{option.text}</Text>
    </View>
  ));
}

const opening = (lines: number) => (lines <= 3 ? lines : 2);

type Ask = PrintPart & { room: AnswerRoom };

const MOST_WORKING = 14;
const MARK_ROOM = 62;
const workingLines = (p: Ask) => Math.min(MOST_WORKING, Math.max(1, p.lines)) - (p.room === "working" ? 1 : 0);
const tailLines = (p: Ask) => (p.room === "lines" ? p.lines - opening(p.lines) : 0);

function Working({ p, s, inset, loose }: { p: Ask; s: S; inset: number; loose?: "start" | "rest" }) {
  const lines = workingLines(p);
  const room = loose === "start" ? LOOSE : loose === "rest" ? Math.max(0, lines - LOOSE) : lines;
  return (
    <View id="working" wrap={false} style={{ marginLeft: inset, paddingTop: room * s.lineHeight }}>
      {p.room === "working" && loose !== "start" ? (
        <View style={{ flexDirection: "row", justifyContent: "flex-end", alignItems: "flex-end", height: s.lineHeight }}>
          <Text style={{ marginBottom: -2 }}>Answer</Text>
          <View style={{ width: 170 * s.scale, marginLeft: 6, borderBottomWidth: 0.7, borderBottomStyle: "dotted", borderBottomColor: DOTS }} />
        </View>
      ) : null}
    </View>
  );
}

function Part({ p, s, number, loose }: { p: Ask; s: S; number?: number; loose?: boolean }) {
  const { text, placed } = takeSpace(p.ask);
  const inset = s.number + (p.label ? s.label : 0);
  const short = bulk(text) + p.options.reduce((sum, option) => sum + option.text.length + 60, 0) <= 1100 && (!placed || bulk(text) / 85 + spaceHeight(placed.space, placed.lines) / 16 < 28);
  return (
    <View wrap={!short}>
      <View style={{ flexDirection: "row" }}>
        <Text style={{ ...s.strong, width: s.number }}>{number ?? ""}</Text>
        {p.label ? <Text style={{ width: s.label }}>{p.label}</Text> : null}
        <View style={{ flex: 1 }}>
          <Wording text={p.ask} s={s} />
          <Choices p={p} s={s} />
        </View>
        <RailMark t={s.type} marks={p.marks} />
      </View>
      {p.lines && p.room !== "lines" ? <Working p={p} s={s} inset={inset} loose={loose ? "start" : undefined} /> : <Lines n={opening(p.lines)} s={s} inset={inset} />}
    </View>
  );
}

function Lines({ n, s, inset }: { n: number; s: S; inset: number }) {
  return <Ruled n={n} height={s.lineHeight} color={DOTS} weight={0.7} style={{ marginLeft: inset, borderBottomStyle: "dotted" }} />;
}

function Lead({ q, s, columns }: { q: PrintQuestion; s: S; columns: number }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Text style={{ ...s.strong, width: s.number }}>{q.number}</Text>
      <View style={{ flex: 1 }}>
        {q.stem ? <View style={{ marginBottom: 7 }}><Wording text={q.stem} s={s} /></View> : null}
        <Tables of={q.source} s={s} columns={columns} />
        <Listings of={q.source.listings} s={s} />
      </View>
    </View>
  );
}

function QuestionBlock({ q, s, columns, last, subject }: { q: PrintQuestion; s: S; columns: number; last: boolean; subject: string }) {
  const led = Boolean(q.stem || q.hasExtras);
  const lead = led ? leadHeight(q, s.scale) : 0;
  const parts: Ask[] = q.parts.map((p) => ({ ...p, room: answerRoom(subject, p.ask) }));
  const working = parts[0].lines && parts[0].room !== "lines" ? workingLines(parts[0]) * s.lineHeight : 0;
  const together = lead + openingHeight(q, s.scale);
  const joined = led && together <= MOST_HELD;
  const loose = joined && working > LOOSE * s.lineHeight && together + working > PAGE_ROOM;
  const held = lead <= PAGE_ROOM;
  const markRoom = MARK_ROOM * Math.min(s.scale, 1.25);
  return parts.map((p, i) => (
    <Fragment key={p.label}>
      {i || !led ? (
        <>
          <NeedsRoom height={markRoom} />
          <Part p={p} s={s} number={i ? undefined : q.number} />
        </>
      ) : joined ? (
        <View wrap={false}>
          <Lead q={q} s={s} columns={columns} />
          <View style={{ minHeight: markRoom }}><Part p={p} s={s} loose={loose} /></View>
        </View>
      ) : (
        <>
          {held ? null : <NeedsRoom height={170} />}
          <View wrap={!held}><Lead q={q} s={s} columns={columns} /></View>
          <NeedsRoom height={markRoom} />
          <Part p={p} s={s} />
        </>
      )}
      {!i && loose ? <Working p={p} s={s} inset={s.number + (p.label ? s.label : 0)} loose="rest" /> : null}
      <Lines n={tailLines(p)} s={s} inset={s.number + (p.label ? s.label : 0)} />
      {last && i === parts.length - 1 ? null : <Gap size={(i === parts.length - 1 ? 24 : 15) * s.ease} />}
    </Fragment>
  ));
}

export function PaperPages({ o, s, apart: wanted }: { o: PdfOptions; s: S; apart: boolean }) {
  const c = o.content;
  const columns = o.enlarged ? 4 : 5;
  const apart = wanted && c.caseStudies.length > 0;
  const questions = c.questions.map(printQuestion);
  const instructions = marksBeside(c.instructions);
  const running = asParagraph(instructions);
  const asked = questions.map((q, i) => (
    <Fragment key={q.number}>
      {q.newPage ? <NewPage /> : null}
      <QuestionBlock q={q} s={s} columns={columns} last={i === questions.length - 1} subject={o.subjectLabel} />
    </Fragment>
  ));
  return (
    <>
      <Page size="A4" id={apart ? "sources" : "questions"} style={s.page}>
        <Footer s={s} label={c.title} more={apart} />
        <View style={s.flow}>
          <Heading o={o} t={s.type} />
          <RailHeading t={s.type}>Teacher</RailHeading>
          {running ? <Text>{running}</Text> : <Points of={instructions} s={s} />}
          <Gap size={18 * s.ease} />
          {c.caseStudies.map((cs, i) => {
            const body = cs.body.flatMap(passages);
            const credited = body.length > 1 && body[0].length < 200 && !body.slice(0, 2).some(isSubheading) && bulk(body[1]) < 900;
            const opening = credited ? 2 : 1;
            return (
              <Fragment key={i}>
                <View wrap={bulk(body[0] ?? "") > 900}>
                  <Text style={s.sourceTitle}>{cs.title}</Text>
                  {body.slice(0, opening).map((p) => <Text key={p} style={isSubheading(p) ? s.subheading : s.para}>{p}</Text>)}
                </View>
                {body.slice(opening).map((p, j) => isSubheading(p) ? <Text key={j} style={s.subheading} minPresenceAhead={60 * s.scale}>{p}</Text> : <Text key={j} style={s.para}>{p}</Text>)}
                <Gap size={2} />
                <Tables of={cs} s={s} columns={columns} />
                {apart && i === c.caseStudies.length - 1 ? null : <Gap size={14 * s.ease} />}
              </Fragment>
            );
          })}
          {apart ? null : asked}
        </View>
      </Page>
      {apart ? (
        <Page size="A4" id="questions" style={s.page}>
          <Footer s={s} label={c.title} more={false} />
          <View style={s.flow}>{asked}</View>
        </Page>
      ) : null}
    </>
  );
}

function SchemeRow({ s, name, marks, children }: { s: S; name: string; marks: number; children: ReactNode }) {
  return (
    <View style={{ flexDirection: "row" }}>
      <Text style={{ ...s.strong, width: s.number + s.label }}>{name}</Text>
      <View style={{ flex: 1 }}>{children}</View>
      <RailMark t={s.type} marks={marks} given />
    </View>
  );
}

export function MarkSchemePages({ o, s }: { o: PdfOptions; s: S }) {
  const c = o.content;
  const inset = s.number + s.label;
  return (
    <Page size="A4" id="scheme" style={s.page}>
      <Footer s={s} label={`Mark scheme: ${c.title}`} />
      <View style={s.flow}>
        <Heading o={o} t={s.type} scheme />
        <RailHeading t={s.type}>Marks</RailHeading>
        <Gap size={16 * s.scale} />
        {c.questions.map((q) => (
          <Fragment key={q.number}>
            {q.markScheme.map((m) => {
              const { text, held } = schemeEntry(q, m);
              const levelled = Boolean(m.levels?.length);
              return (
                <Fragment key={m.label}>
                  <NeedsRoom height={levelled ? 170 : 110} />
                  <View wrap={levelled || !held}>
                    <SchemeRow s={s} name={`${q.number}${q.parts.length > 1 ? ` ${m.label}` : ""}`} marks={m.marks}>
                      <Text style={s.strong}>{text}</Text>
                    </SchemeRow>
                    <View style={{ marginLeft: inset, marginTop: 5 }}>
                      {m.levels && levelled ? (
                        <View style={{ marginBottom: 9 }}>
                          <View style={s.levelHead}>
                            {["Level", "Marks", "What the answer shows"].map((head, i) => <Text key={head} style={{ ...s.small, ...s.strong, ...(i > 1 ? { flex: 1 } : { width: 50 * s.scale }) }}>{head}</Text>)}
                          </View>
                          {m.levels.map((level) => (
                            <View key={level.level} wrap={bulk(level.descriptor) > 1000} style={s.level}>
                              <Text style={{ ...s.small, ...s.strong, width: 50 * s.scale }}>{level.level}</Text>
                              <Text style={{ ...s.small, width: 50 * s.scale }}>{level.marks}</Text>
                              <Text style={{ ...s.small, flex: 1 }}>{level.descriptor}</Text>
                            </View>
                          ))}
                        </View>
                      ) : null}
                      {levelled && m.guidance.length ? <><NeedsRoom height={62 * s.scale} /><Text style={{ ...s.small, ...s.strong, marginBottom: 3 }}>Points the answer may include</Text></> : null}
                      {m.guidance.map((line, i) => {
                        const credit = splitCredit(line);
                        return (
                          <View key={i} wrap={bulk(credit.text) > 1000} style={{ flexDirection: "row", marginBottom: 3 }}>
                            <Text style={{ ...s.small, width: 12 * s.scale }}>•</Text>
                            <Text style={{ ...s.small, flex: 1 }}>{credit.text}</Text>
                            <Text style={{ ...s.small, width: s.marks, textAlign: "right" }}>{credit.marks === undefined ? "" : `[${credit.marks}]`}</Text>
                          </View>
                        );
                      })}
                      <Listings of={m.listings} s={s} />
                    </View>
                  </View>
                  <Gap size={11 * s.ease} />
                </Fragment>
              );
            })}
            {q.modelAnswer && bulk(q.modelAnswer) > 1600 ? <NeedsRoom height={110 * s.scale} /> : null}
            {q.modelAnswer ? (
              <View id="model" style={{ ...s.model, marginLeft: inset }} wrap={bulk(q.modelAnswer) > 1600}>
                <Text id="model-heading" style={{ ...s.small, ...s.strong, marginBottom: 3 }}>Model answer</Text>
                {paragraphs(q.modelAnswer).map((p, i) => <Text key={i} style={{ ...s.small, marginBottom: 4 }}>{p}</Text>)}
              </View>
            ) : null}
            <Gap size={18 * s.ease} />
          </Fragment>
        ))}
        <Text style={{ ...s.strong, textAlign: "right" }}>{`Total: ${c.questions.reduce((sum, q) => sum + partTotal(q), 0)} marks`}</Text>
      </View>
    </Page>
  );
}
