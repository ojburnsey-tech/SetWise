import type { Art, Letter } from "@/lib/designs/art";
import { circuitSheet } from "./circuit";
import { drawingSheet } from "./drawing";
import { equationSheet } from "./equation";
import { describeExtra, drawExtra } from "./extras";
import { describePicture, pictureSheet } from "./picture";
import { chartSheet, graphSheet, type Sheet, type View } from "./plot";
import type { Figure } from "./types";
import { widthOf } from "./widths";

export * from "./types";
export type { Sheet, View } from "./plot";

const PAD = 8;

export function sheetOf(figure: Figure, view?: View): Sheet {
  switch (figure.kind) {
    case "graph":
      return graphSheet(figure.of);
    case "chart":
      return chartSheet(figure.of);
    case "drawing":
      return drawingSheet(figure.of, view);
    case "circuit":
      return circuitSheet(figure.of);
    case "equations":
      return equationSheet(figure.of);
    case "extra":
      return drawExtra(figure.of).sheet;
    case "picture":
      return pictureSheet(figure.of);
  }
}

function shift(d: string, dx: number, dy: number) {
  let across = true;
  return d.replace(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g, (value) => {
    const moved = Number(value) + (across ? dx : dy);
    across = !across;
    return String(Number(moved.toFixed(2)));
  });
}

function spread(l: Letter) {
  const width = widthOf(l.text, l.size) * (l.heavy ? 1.12 : 1);
  const left = l.x - width * { start: 0, middle: 0.5, end: 1 }[l.anchor ?? "middle"];
  return [[left, l.y - l.size * 0.8], [left + width, l.y + l.size * 0.25]];
}

const kept = new WeakMap<object, Art>();

export function boundsOf({ shapes, letters }: Sheet) {
  const spots = [
    ...letters.flatMap(spread),
    ...shapes.flatMap((s) => {
      const numbers = (s.d.match(/-?\d+(?:\.\d+)?(?:e-?\d+)?/g) ?? []).map(Number);
      return Array.from({ length: Math.floor(numbers.length / 2) }, (_, i) => [numbers[i * 2], numbers[i * 2 + 1]]);
    }),
  ];
  const [xs, ys] = [spots.map((s) => s[0]), spots.map((s) => s[1])];
  const edge = (values: number[], pick: (a: number, b: number) => number) => values.reduce((a, b) => pick(a, b), values[0] ?? 0);
  return { left: edge(xs, Math.min), right: edge(xs, Math.max), top: edge(ys, Math.min), bottom: edge(ys, Math.max) };
}

export function figureArt(figure: Figure): Art {
  const old = kept.get(figure.of);
  if (old) return old;
  const sheet = sheetOf(figure);
  const { shapes, letters, image } = sheet;
  const { left, right, top, bottom } = boundsOf(sheet);
  const [dx, dy] = [PAD - left, PAD - top];
  const [width, height] = [Math.ceil(right - left + PAD * 2), Math.ceil(bottom - top + PAD * 2)];
  const art = {
    width,
    height,
    ...(image ? { image: { ...image, x: image.x + dx, y: image.y + dy } } : {}),
    shapes: [...(image ? [] : [{ d: `M0 0 L${width} 0 L${width} ${height} L0 ${height} Z`, fill: "#FFFFFF" }]), ...shapes.map((s) => ({ ...s, d: shift(s.d, dx, dy) }))],
    letters: letters.map((l) => ({ ...l, x: Number((l.x + dx).toFixed(2)), y: Number((l.y + dy).toFixed(2)) })),
  };
  kept.set(figure.of, art);
  return art;
}

const pair = (p: { x: number; y: number }) => `(${p.x}, ${p.y})`;

export function describe(figure: Figure): string {
  switch (figure.kind) {
    case "graph": {
      const { x, y, series } = figure.of;
      const axes = `${x.label || "x"} runs from ${x.min} to ${x.max} and ${y.label || "y"} from ${y.min} to ${y.max}`;
      const names = x.names ? ` The bottom axis reads ${x.names.join(", ")}.` : "";
      const extra = [
        ...(figure.of.guides ?? []).map((g) => `Dashed line at ${g.axis} = ${g.at}${g.label ? `, ${g.label}` : ""}`),
        ...(figure.of.bands ?? []).map((b) => `Shaded from ${b.from} to ${b.to}`),
        ...(figure.of.labels ?? []).map((l) => `${l.text || "Marked point"} at ${pair(l)}`),
        ...(figure.of.right ? [`Second axis on the right, ${figure.of.right.label}, from ${figure.of.right.min} to ${figure.of.right.max}`] : []),
      ];
      const also = `${names}${extra.length ? ` ${extra.join(". ")}.` : ""}`;
      if (!series.length) return `Blank graph grid. ${axes}.${also}`;
      return `Graph. ${axes}. ${series.map((s) => `${s.name || (s.join === "points" ? "Plotted points" : s.join.startsWith("plotted") ? "Plotted points, joined" : "Line")}: ${s.points.map(pair).join(", ")}`).join(". ")}.${also}`;
    }
    case "chart": {
      const { y, groups, series } = figure.of;
      return `${figure.of.layout === "sideways" ? "Sideways bar" : figure.of.layout === "stacked" ? "Stacked bar" : "Bar"} chart of ${y.label}. ${series.map((s) => `${s.name ? `${s.name}: ` : ""}${groups.map((g, i) => `${g} ${s.values[i]}`).join(", ")}`).join(". ")}.`;
    }
    case "drawing": {
      const { lines, angles, circles, notes } = figure.of;
      const parts = [
        ...lines.map((l) => `${l.style === "arrow" ? "arrow" : "line"} ${l.from} to ${l.to}${l.label ? ` labelled ${l.label}` : ""}`),
        ...circles.map((c) => `circle with centre ${c.centre}`),
        ...angles.filter((a) => a.label).map((a) => `angle at ${a.at} between ${a.from} and ${a.to} is ${a.label}`),
        ...notes.map((n) => n.text),
      ];
      return `Diagram: ${parts.join("; ")}.`;
    }
    case "circuit": {
      const { supply, supplyLabel, components } = figure.of;
      const item = (c: (typeof components)[number]) => `${c.kind}${c.label ? ` ${c.label}` : ""}${c.voltmeter ? " with a voltmeter across it" : ""}`;
      const main = components.filter((c) => !c.branch).map(item);
      const branches = [...new Set(components.map((c) => c.branch).filter(Boolean))].sort().map((b, i) => `parallel branch ${i + 1}: ${components.filter((c) => c.branch === b).map(item).join(", ")}`);
      return `Circuit with a ${supply}${supplyLabel ? ` (${supplyLabel})` : ""}. ${[...(main.length ? [`In series: ${main.join(", ")}`] : []), ...branches].join(". ")}.`;
    }
    case "equations":
      return figure.of.join("; ");
    case "extra":
      return describeExtra(figure.of);
    case "picture":
      return describePicture(figure.of);
  }
}
