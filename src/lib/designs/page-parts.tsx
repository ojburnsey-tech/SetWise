import { Fragment, type ReactNode } from "react";
import { Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import type { Listing } from "@/lib/papers/types";
import type { Art } from "./art";
import { bulk, EndMark, Listings, SchemeFlow, Tables, clip, face, markWord, passages, splitCredit, type DesignContext, type PrintPart, type PrintQuestion, type TableLook } from "./kit";
import { isSubheading } from "@/lib/papers/subheading";

export type Head = { number: number; topic: string; marks: number };

export type PageLook = {
  label: number;
  marks: number;
  indent?: number;
  small: Style;
  strong: Style;
  table: TableLook;
  code: { size: number; title: Style; frame: Style; gutter: Style };
  head: (q: Head) => ReactNode;
  name: (label: string) => ReactNode;
  worth: (marks: number) => ReactNode;
  credit?: (marks: number | undefined) => ReactNode;
  level: Style;
  levelName?: Style;
  denied?: Style;
  model: Style;
  modelTitle?: Style;
};

export function Picture({ art, family, heavy }: { art: Art; family: string; heavy?: string }) {
  return (
    <View style={{ width: art.width, height: art.height }}>
      <Svg width={art.width} height={art.height} viewBox={`0 0 ${art.width} ${art.height}`} style={{ position: "absolute", left: 0, top: 0 }}>
        {art.shapes.map((s, i) => <Path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? (s.width ?? 1) : 0} />)}
        {(art.letters ?? []).map((l, i) => (
          <Text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor ?? "middle"} fill={l.fill} style={{ fontFamily: face(l.heavy && heavy ? heavy : family), fontSize: l.size, fontWeight: l.heavy && !heavy ? "bold" : "normal" }}>{l.text}</Text>
        ))}
      </Svg>
    </View>
  );
}

export function Code({ of, look }: { of?: Listing[]; look: PageLook }) {
  return <Listings of={of} size={look.code.size} title={look.code.title} frame={look.code.frame} gutter={look.code.gutter} />;
}

export function Extras({ q, look, large }: { q: PrintQuestion; look: PageLook; large: boolean }) {
  return (
    <>
      <Tables of={q.source} look={look.table} columns={large ? 4 : 6} />
      <Code of={q.source.listings} look={look} />
    </>
  );
}

export function SourceTexts({ c, look, title, frame }: { c: DesignContext; look: PageLook; title: Style; frame?: Style }) {
  return c.content.caseStudies.map((cs, i) => (
    <Fragment key={i}>
      <View style={{ marginBottom: 20, ...frame }}>
        <Text style={title} minPresenceAhead={80}>{cs.title}</Text>
        {cs.body.flatMap(passages).map((p, j) => isSubheading(p) ? <Text key={j} style={{ ...look.strong, marginTop: 3, marginBottom: 4 }} minPresenceAhead={60}>{p}</Text> : <Text key={j} style={{ marginBottom: 6 }}>{p}</Text>)}
        <Tables of={cs} look={look.table} columns={c.large ? 4 : 6} />
      </View>
    </Fragment>
  ));
}

export function Choices({ p, box, letter }: { p: PrintPart; box: ReactNode; letter: Style }) {
  return p.options.map((o) => (
    <View key={o.letter} style={{ flexDirection: "row", alignItems: "center", marginTop: 6 }}>
      {box}
      <Text style={letter}>{o.letter}</Text>
      <Text style={{ flex: 1 }}>{o.text}</Text>
    </View>
  ));
}

export function PageFoot({ label, left, right, bottom, look, end, total = true, strong }: { label: string; left: number; right: number; bottom: number; look: Style; end?: string; total?: boolean; strong?: Style }) {
  return (
    <>
      <Text fixed style={{ position: "absolute", left, bottom, ...look }}>{clip(label, 64)}</Text>
      <Text fixed style={{ position: "absolute", right, width: 70, bottom, textAlign: "right", ...look, ...strong }} render={({ pageNumber, totalPages }) => (total ? `${pageNumber} of ${totalPages}` : `${pageNumber}`)} />
      {end ? <EndMark style={{ left, width: 200, bottom: bottom + 14, ...look, ...strong }}>{end}</EndMark> : null}
    </>
  );
}

export function Fields({ line, name, height = 30, gap = 18 }: { line: Style; name: Style; height?: number; gap?: number }) {
  return (
    <View style={{ flexDirection: "row" }}>
      {[["Name", 2.4], ["Class", 1], ["Date", 1]].map(([label, flex], i) => (
        <View key={label} style={{ flex: flex as number, marginLeft: i ? gap : 0, height, justifyContent: "flex-end", ...line }}>
          <Text style={name}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

export const spokenMarks = (n: number) => `${n} ${markWord(n)}`;

export function SchemeParts({ c, look }: { c: DesignContext; look: PageLook }) {
  const { small, strong } = look;
  const inset = (look.indent ?? 0) + look.label;
  return (
    <SchemeFlow
      c={c}
      entry={({ q, m, text, label, first }) => (
        <View style={{ marginBottom: 12, paddingTop: first ? 8 : 0 }}>
          {first ? look.head({ number: q.number, topic: q.topic, marks: q.parts.reduce((sum, p) => sum + p.marks, 0) }) : null}
          <View style={{ flexDirection: "row", marginBottom: 5, marginLeft: look.indent ?? 0 }}>
            <View style={{ width: look.label }}>{label ? look.name(label) : null}</View>
            <Text style={{ flex: 1, paddingRight: 10, ...small, ...strong }}>{text}</Text>
            <View style={{ width: look.marks, alignItems: "flex-end" }}>{look.worth(m.marks)}</View>
          </View>
          <View style={{ marginLeft: inset }}>
            {(m.levels ?? []).map((l) => (
              <View key={l.level} wrap={bulk(l.descriptor) > 1000} style={{ flexDirection: "row", alignItems: "flex-start", paddingVertical: 5, ...look.level }}>
                <Text style={{ width: 52 * c.k, ...small, ...strong, ...look.levelName }}>{l.level}</Text>
                <Text style={{ flex: 1, ...small }}>{l.descriptor}</Text>
                <Text style={{ width: 44 * c.k, textAlign: "right", ...small, ...strong }}>{l.marks}</Text>
              </View>
            ))}
            {m.levels?.length ? <View style={{ height: 5 }} /> : null}
            {m.guidance.map((g, i) => {
              const line = splitCredit(g);
              return (
                <View key={i} style={{ flexDirection: "row", marginBottom: 2.5 }}>
                  {look.credit ? look.credit(line.marks) : null}
                  <Text style={{ flex: 1, ...small, ...(line.denied ? { ...strong, ...look.denied } : {}) }}>{line.text}</Text>
                  {look.credit ? null : <Text style={{ width: 30, textAlign: "right", ...small, ...strong }}>{line.marks ?? ""}</Text>}
                </View>
              );
            })}
            <Code of={m.listings} look={look} />
          </View>
        </View>
      )}
      model={(_, text) => (
        <View style={{ marginLeft: inset, marginBottom: 18, ...look.model }}>
          <Text style={{ ...small, ...strong, marginBottom: 3, ...look.modelTitle }} minPresenceAhead={40}>Model answer</Text>
          {text.map((p, i) => <Text key={i} style={{ ...small, marginBottom: 5 }}>{p}</Text>)}
        </View>
      )}
    />
  );
}
