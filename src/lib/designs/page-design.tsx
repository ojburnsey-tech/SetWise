import type { ReactNode } from "react";
import { Page, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import { Flow, Hold, QuestionFlow, Ruled, face, plainLabel, shortPart, type Design, type DesignContext, type PrintPart, type PrintQuestion, heldLines } from "./kit";
import { Choices, Extras, PageFoot, SchemeParts, SourceTexts, type PageLook } from "./page-parts";

export type PagePlan = {
  font: string;
  size: number;
  leading: number;
  ink: string;
  paper?: string;
  left: number;
  right: number;
  top: number;
  bottom: number;
  rule: { color: string; weight: number; height?: number; dashed?: boolean };
  box: ReactNode;
  foot: { bottom: number; look: Style; strong?: Style; total?: boolean };
  source: Style;
  sourceFrame?: Style;
  held?: number;
  space?: number;
  after?: number;
  look: (c: DesignContext) => PageLook;
  opening: (c: DesignContext, scheme: boolean) => ReactNode;
  backdrop?: (c: DesignContext, scheme: boolean) => ReactNode;
  part?: (p: PrintPart, c: DesignContext, look: PageLook, q: PrintQuestion) => ReactNode;
  tail?: (p: PrintPart, c: DesignContext, look: PageLook, q: PrintQuestion) => ReactNode;
  lead?: (q: PrintQuestion, c: DesignContext, look: PageLook) => ReactNode;
};

export const scaled = (style: Style, k: number): Style => (typeof style.fontSize === "number" ? { ...style, fontSize: style.fontSize * k } : style);

export function pageDesign(plan: PagePlan): Design {
  const held = plan.held ?? 3;
  const lines = (n: number, c: DesignContext, look: PageLook) => (
    <Ruled n={n} height={(plan.rule.height ?? 24.5) * c.k} color={plan.rule.color} weight={plan.rule.weight} style={{ marginLeft: look.label, ...(plan.rule.dashed ? { borderBottomStyle: "dashed" } : {}) }} />
  );
  const part = (p: PrintPart, c: DesignContext, look: PageLook) => (
    <Hold when={shortPart(p)}>
      <View style={{ flexDirection: "row" }}>
        <View style={{ width: look.label }}>{p.label ? look.name(plainLabel(p.label)) : null}</View>
        <View style={{ flex: 1, paddingRight: 8 }}>
          <Text>{p.ask}</Text>
          <Choices p={p} letter={{ width: 18 * c.k, ...look.strong }} box={plan.box} />
        </View>
        <View style={{ width: look.marks, alignItems: "flex-end" }}>{look.worth(p.marks)}</View>
      </View>
      {lines(heldLines(p.lines, held), c, look)}
    </Hold>
  );
  const sheet = (c: DesignContext, scheme: boolean, children: ReactNode) => (
    <Page size="A4" style={{ fontFamily: face(plan.font), fontSize: plan.size * c.k, color: plan.ink, backgroundColor: plan.paper, paddingLeft: plan.left, paddingRight: plan.right, paddingTop: plan.top, paddingBottom: plan.bottom }}>
      {plan.backdrop?.(c, scheme)}
      <PageFoot label={scheme ? `Mark scheme: ${c.content.title}` : c.content.title} left={plan.left} right={plan.right} bottom={plan.foot.bottom} look={plan.foot.look} strong={plan.foot.strong} total={plan.foot.total} end={scheme ? undefined : "End of questions"} />
      <Flow size={plan.size * c.k} lineHeight={plan.leading}>
        {plan.opening(c, scheme)}
        {children}
      </Flow>
    </Page>
  );
  return {
    paper: (c) => {
      const look = plan.look(c);
      return sheet(c, false, (
        <>
          <SourceTexts c={c} look={look} title={scaled({ marginBottom: 6, lineHeight: 1.2, ...plan.source }, c.k)} frame={plan.sourceFrame} />
          <QuestionFlow
            c={c}
            space={plan.space ?? 17}
            after={plan.after ?? 12}
            lead={(q) => plan.lead?.(q, c, look) ?? (
              <View>
                {look.head(q)}
                {q.stem ? <Text style={{ marginBottom: 8 }}>{q.stem}</Text> : null}
                <Extras q={q} look={look} large={c.large} />
              </View>
            )}
            part={(p, q) => (plan.part ? plan.part(p, c, look, q) : part(p, c, look))}
            tail={(p, q) => (plan.tail ? plan.tail(p, c, look, q) : p.lines > heldLines(p.lines, held) ? lines(p.lines - heldLines(p.lines, held), c, look) : null)}
          />
        </>
      ));
    },
    scheme: (c) => sheet(c, true, <SchemeParts c={c} look={plan.look(c)} />),
  };
}

export function Lines({ of, size, leading = 1.4 }: { of: string[]; size: number; leading?: number }) {
  return of.map((t, i) => <Text key={i} style={{ fontSize: size, lineHeight: leading }}>{t}</Text>);
}

export const subjectLine = (c: DesignContext, scheme: boolean) => (scheme ? `${c.subject} mark scheme` : c.subject);
