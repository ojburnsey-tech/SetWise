import { Children, Fragment, cloneElement, isValidElement, type ReactElement, type ReactNode } from "react";
import { Page, Path, Svg, View } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import type { Style } from "@react-pdf/stylesheet";
import { EndMark, Gap, NewPage } from "@/lib/designs/kit";
import { TABLE_ROW, spaceArt, spaceHeight, takeSpace, type Placed } from "@/lib/papers/space";
import type { PaperContent } from "@/lib/papers/types";
import { isStyled, styledLines } from "@/lib/papers/wording";

type Props = { children?: ReactNode; style?: Style; fixed?: boolean; id?: string; render?: unknown };
type Node = ReactElement<Props>;
type Look = { strong: Style; fit: boolean };

const BREAK = "new-page";
const END = "end-mark";
const INK = "#2A2F38";

export const needsArranging = (content: PaperContent) => /[\u2061-\u2064]|"space":\{|"newPage":true|"fit":true/.test(JSON.stringify(content));

const isNode = (node: ReactNode): node is Node => isValidElement<Props>(node);
const typeOf = (node: Node) => node.type as unknown;

function words(text: string, strong: Style): ReactNode {
  if (!isStyled(text)) return text;
  return styledLines(text).map((line, i) => (
    <Fragment key={i}>
      {i ? "\n" : null}
      {line.map((run, k) => (run.bold || run.underline ? (
        <Text key={k} style={{ ...(run.bold ? strong : {}), ...(run.underline ? { textDecoration: "underline" } : {}) }}>{run.text}</Text>
      ) : run.text))}
    </Fragment>
  ));
}

function SpaceView({ placed: { space, lines } }: { placed: Placed }) {
  const box = { marginTop: 8, marginBottom: 4, backgroundColor: "#FFFFFF" } as const;
  if (space.kind === "box") return <View wrap={false} style={{ ...box, height: spaceHeight(space, lines), borderWidth: 0.9, borderColor: INK }} />;
  if (space.kind === "table") {
    const headed = space.columns.some((name) => name.trim());
    const rows = [...(headed ? [space.columns] : []), ...Array.from({ length: space.rows }, () => space.columns.map(() => ""))];
    return (
      <View wrap={false} style={{ ...box, borderTopWidth: 0.9, borderLeftWidth: 0.9, borderColor: INK }}>
        {rows.map((row, r) => (
          <View key={r} style={{ flexDirection: "row", minHeight: TABLE_ROW }}>
            {row.map((name, i) => (
              <View key={i} style={{ flex: 1, borderRightWidth: 0.9, borderBottomWidth: 0.9, borderColor: INK, padding: 5 }}>
                {name ? <Text style={{ fontSize: 10, lineHeight: 1.3, color: "#111111" }}>{name}</Text> : null}
              </View>
            ))}
          </View>
        ))}
      </View>
    );
  }
  const art = spaceArt(space, lines);
  return (
    <View wrap={false} style={{ ...box, width: art.width, maxWidth: "100%", aspectRatio: art.width / art.height }}>
      <Svg viewBox={`0 0 ${art.width} ${art.height}`} style={{ width: "100%", height: "100%" }}>
        {art.shapes.map((s, i) => <Path key={i} d={s.d} fill={s.fill ?? "none"} stroke={s.stroke} strokeWidth={s.stroke ? s.width : 0} />)}
        {(art.letters ?? []).map((l, i) => <Text key={`t${i}`} x={l.x} y={l.y} textAnchor={l.anchor} fill={l.fill} style={{ fontFamily: "Symbols", fontSize: l.size }}>{l.text}</Text>)}
      </Svg>
    </View>
  );
}

const PLACE = /^(flex|width|minWidth|maxWidth|margin|padding|position|top|left|right|bottom|alignSelf)/;

function writing(node: Node, look: Look, key: string | null): ReactNode {
  let placed: Placed | undefined;
  const children = Children.map(node.props.children, (child) => {
    if (isNode(child)) return expand(child, look);
    if (typeof child !== "string") return child;
    const taken = takeSpace(child);
    placed ??= taken.placed;
    return <Fragment>{words(taken.text, look.strong)}</Fragment>;
  });
  if (!placed) return cloneElement(node, undefined, children);
  const style = Object.entries(node.props.style ?? {});
  const outer = Object.fromEntries(style.filter(([name]) => PLACE.test(name)));
  const inner = Object.fromEntries(style.filter(([name]) => !PLACE.test(name)));
  return (
    <View key={key} style={outer}>
      {cloneElement(node, { style: inner }, children)}
      <SpaceView placed={placed} />
    </View>
  );
}

function expand(node: ReactNode, look: Look): ReactNode {
  return Children.map(node, (child) => {
    if (!isNode(child)) return child;
    const type = typeOf(child);
    if (type === NewPage) return <View id={BREAK} />;
    if (type === EndMark) return cloneElement(EndMark(child.props as Parameters<typeof EndMark>[0]) as Node, { id: END, turn: (child.props as { turn?: string }).turn } as Partial<Props>);
    if (type === Gap && look.fit) return Gap({ size: (child.props as { size: number }).size * 0.45 });
    if (type === (Text as unknown) && !child.props.render) return writing(child, look, child.key);
    if (typeof type === "function") return expand((type as (props: object) => ReactNode)(child.props), look);
    if (type === Fragment) return expand(child.props.children, look);
    if (type === Svg || child.props.render) return child;
    return child.props.children === undefined ? child : cloneElement(child, undefined, expand(child.props.children, look));
  });
}

function count(node: ReactNode): number {
  let found = 0;
  Children.forEach(node, (child) => {
    if (isNode(child)) found += child.props.id === BREAK ? 1 : count(child.props.children);
  });
  return found;
}

function turned(node: Node): ReactNode {
  const { turn } = node.props as Props & { turn?: string };
  return turn ? cloneElement(node, { render: () => turn } as Partial<Props>) : null;
}

function withoutEnd(node: Node): ReactNode {
  if (typeof node.props.children !== "object") return node;
  return cloneElement(node, undefined, Children.map(node.props.children, (child) => {
    if (!isNode(child)) return child;
    return child.props.id === END ? turned(child) : withoutEnd(child);
  }));
}

function pages(page: Node): ReactNode {
  const breaks = count(page.props.children);
  if (!breaks) return page;
  return Array.from({ length: breaks + 1 }, (_, wanted) => {
    let at = 0;
    let printed = false;
    const keep = (node: ReactNode): ReactNode => Children.map(node, (child) => {
      if (!isNode(child)) return at === wanted ? child : null;
      if (child.props.id === BREAK) {
        at++;
        return null;
      }
      if (child.props.id === END) return wanted === breaks ? child : turned(child);
      if (child.props.fixed) return wanted === breaks ? child : withoutEnd(child);
      if (count(child.props.children)) return cloneElement(child, undefined, keep(child.props.children));
      if (at !== wanted) return null;
      printed = true;
      return child;
    });
    const children = keep(page.props.children);
    return printed ? cloneElement(page, { key: wanted } as Partial<Props>, children) : null;
  });
}

export function arrange(node: ReactNode, content: PaperContent, strong: Style = { fontWeight: "bold" }): ReactNode {
  if (!needsArranging(content)) return node;
  return Children.map(expand(node, { strong, fit: Boolean(content.fit) }), (child) => (isNode(child) && typeOf(child) === (Page as unknown) ? <Fragment>{pages(child)}</Fragment> : child));
}

