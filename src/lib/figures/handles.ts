import type { Figure, View } from "./index";
import { sheetOf } from "./index";
import { drawExtra } from "./extras";
import { chartBars, chartFrame, divisions, graphFrame, steps } from "./plot";
import { pictureHandles } from "./picture";
import type { Axis, Chart, Circuit, Drawing, Graph } from "./types";

export type Spot = { x: number; y: number };
export type Handle = Spot & {
  id: string;
  name: string;
  value: string;
  move?: (to: Spot) => Figure;
  nudge?: (dx: number, dy: number) => Figure;
};

const tidy = (value: number) => Number(value.toPrecision(10));
const swap = <T,>(list: T[], index: number, item: T) => list.map((old, i) => (i === index ? item : old));

function snap(value: number, axis: Axis, parts: number) {
  const unit = axis.step / parts;
  return tidy(Math.min(axis.max, Math.max(axis.min, axis.min + Math.round((value - axis.min) / unit) * unit)));
}

function graphTools(graph: Graph) {
  const f = graphFrame(graph);
  const side = (other?: boolean) => (other && graph.right ? graph.right : graph.y);
  const parts = (axis: Axis) => (axis === graph.right ? divisions(axis.step, f.high / steps(axis)) : f.fineY);
  const partsX = graph.x.names ? 1 : f.fineX;
  const read = ({ x, y }: Spot, axis = graph.y) => ({
    x: snap(graph.x.min + ((x - f.left) / f.width) * (graph.x.max - graph.x.min), graph.x, partsX),
    y: snap(axis.min + ((f.bottom - y) / f.high) * (axis.max - axis.min), axis, parts(axis)),
  });
  const push = (at: Spot, dx: number, dy: number, axis = graph.y) => ({
    x: snap(at.x + (dx * graph.x.step) / partsX, graph.x, partsX),
    y: snap(at.y + (dy * axis.step) / parts(axis), axis, parts(axis)),
  });
  return { f, side, read, push };
}

function between(points: Spot[], index: number, to: Spot, curved: boolean, unit: number) {
  if (!curved) return to;
  const [before, after] = [points[index - 1]?.x ?? -Infinity, points[index + 1]?.x ?? Infinity];
  return { ...to, x: tidy(to.x <= before ? before + unit : to.x >= after ? after - unit : to.x) };
}

function graphHandles(graph: Graph): Handle[] {
  const { f, side, read, push } = graphTools(graph);
  const as = (patch: Partial<Graph>): Figure => ({ kind: "graph", of: { ...graph, ...patch } });
  const unit = graph.x.step / (graph.x.names ? 1 : f.fineX);
  const points = graph.series.flatMap((line, s) => line.points.map((p, i): Handle => {
    const axis = side(line.right);
    const set = (to: Spot) => {
      const placed = between(line.points, i, to, line.join.endsWith("curve"), unit);
      return as({ series: swap(graph.series, s, { ...line, points: swap(line.points, i, placed) }) });
    };
    return {
      id: `point-${s}-${i}`, x: f.across(p.x), y: (axis === graph.right ? f.downRight : f.down)(p.y),
      name: `Point ${i + 1}${line.name ? ` of ${line.name}` : ""}`, value: `${graph.x.names?.[Math.round((p.x - graph.x.min) / graph.x.step)] ?? p.x}, ${p.y}`,
      move: (to) => set(read(to, axis)),
      nudge: (dx, dy) => set(push(p, dx, dy, axis)),
    };
  }));
  const labels = (graph.labels ?? []).map((l, i): Handle => {
    const set = (to: Spot) => as({ labels: swap(graph.labels!, i, { ...l, ...to }) });
    return { id: `label-${i}`, x: f.across(l.x), y: f.down(l.y), name: `Label ${l.text || i + 1}`, value: `${l.x}, ${l.y}`, move: (to) => set(read(to)), nudge: (dx, dy) => set(push(l, dx, dy)) };
  });
  const guides = (graph.guides ?? []).map((g, i): Handle => {
    const set = (to: Spot) => as({ guides: swap(graph.guides!, i, { ...g, at: to[g.axis] }) });
    const upright = g.axis === "x";
    return {
      id: `guide-${i}`, x: upright ? f.across(g.at) : f.left + f.width, y: upright ? f.top : f.down(g.at), name: `Guide line ${g.label || i + 1}`, value: String(g.at),
      move: (to) => set(read(to)), nudge: (dx, dy) => set(push({ x: g.at, y: g.at }, dx, dy)),
    };
  });
  return [...points, ...labels, ...guides];
}

function chartHandles(chart: Chart): Handle[] {
  const c = chartFrame(chart);
  const { y } = chart;
  const parts = divisions(y.step, (c.f ? c.f.high : c.width) / steps(y));
  return chartBars(chart).map(({ g, s, value, from, to, middle }): Handle => {
    const least = c.at(y.min);
    const span = c.at(y.max) - least;
    const amount = (at: number) => y.min + ((at - least) / span) * (y.max - y.min);
    const base = c.stacked ? amount(from) : 0;
    const set = (total: number): Figure => {
      const placed = tidy(snap(total, y, parts) - base);
      return { kind: "chart", of: { ...chart, series: swap(chart.series, s, { ...chart.series[s], values: swap(chart.series[s].values, g, c.stacked ? Math.max(0, placed) : placed) }) } };
    };
    return {
      id: `bar-${s}-${g}`, x: c.sideways ? to : middle, y: c.sideways ? middle : to,
      name: [chart.groups[g], chart.series[s].name].filter(Boolean).join(", "), value: String(value),
      move: (spot) => set(amount(c.sideways ? spot.x : spot.y)),
      nudge: (dx, dy) => set(base + value + ((c.sideways ? dx : dy) * y.step) / parts),
    };
  });
}

const unitFor = (scale: number) => {
  const rough = 2.5 / scale;
  const power = 10 ** Math.floor(Math.log10(rough));
  return [1, 2, 5, 10].map((n) => n * power).find((n) => n >= rough) ?? rough;
};

export function moveCorner(drawing: Drawing, index: number, to: Spot): Drawing {
  const old = drawing.points[index];
  const at = new Map(drawing.points.map((p) => [p.name, { x: p.x, y: p.y }]));
  at.set(old.name, to);
  for (const arc of drawing.arcs) {
    const centre = at.get(arc.centre);
    const [from, end] = [at.get(arc.from), at.get(arc.to)];
    if (!centre || !from || !end) continue;
    if (arc.centre === old.name) {
      for (const name of new Set([arc.from, arc.to])) at.set(name, { x: tidy(at.get(name)!.x + to.x - old.x), y: tidy(at.get(name)!.y + to.y - old.y) });
    } else if (arc.from === old.name || arc.to === old.name) {
      const other = arc.from === old.name ? arc.to : arc.from;
      if (other === old.name) continue;
      const radius = Math.hypot(to.x - centre.x, to.y - centre.y);
      const turn = Math.atan2(at.get(other)!.y - centre.y, at.get(other)!.x - centre.x);
      at.set(other, { x: tidy(centre.x + radius * Math.cos(turn)), y: tidy(centre.y + radius * Math.sin(turn)) });
    }
  }
  return { ...drawing, points: drawing.points.map((p) => ({ ...p, ...at.get(p.name) })) };
}

export function drawingSpot(view: View, { x, y }: Spot, others: Spot[] = []): Spot {
  const unit = unitFor(view.scale);
  const raw = { x: view.minX + x / view.scale, y: view.maxY - y / view.scale };
  const settle = (value: number, line: number[]) => {
    const near = line.find((v) => Math.abs(v - value) * view.scale < 4);
    return tidy(near ?? Math.round(value / unit) * unit);
  };
  return { x: settle(raw.x, others.map((p) => p.x)), y: settle(raw.y, others.map((p) => p.y)) };
}

function drawingHandles(drawing: Drawing, view: View): Handle[] {
  const as = (of: Drawing): Figure => ({ kind: "drawing", of });
  const place = (p: Spot) => ({ x: (p.x - view.minX) * view.scale, y: (view.maxY - p.y) * view.scale });
  const unit = unitFor(view.scale);
  const step = (p: Spot, dx: number, dy: number) => ({ x: tidy(p.x + dx * unit), y: tidy(p.y + dy * unit) });
  return [
    ...drawing.points.map((p, i): Handle => ({
      id: `corner-${i}`, ...place(p), name: `Point ${p.name}`, value: `${p.x}, ${p.y}`,
      move: (to) => as(moveCorner(drawing, i, drawingSpot(view, to, drawing.points.filter((q) => q !== p)))),
      nudge: (dx, dy) => as(moveCorner(drawing, i, step(p, dx, dy))),
    })),
    ...drawing.notes.map((n, i): Handle => ({
      id: `note-${i}`, ...place(n), name: `Words ${n.text}`, value: `${n.x}, ${n.y}`,
      move: (to) => as({ ...drawing, notes: swap(drawing.notes, i, { ...n, ...drawingSpot(view, to) }) }),
      nudge: (dx, dy) => as({ ...drawing, notes: swap(drawing.notes, i, { ...n, ...step(n, dx, dy) }) }),
    })),
    ...drawing.circles.flatMap((c, i): Handle[] => {
      const centre = drawing.points.find((p) => p.name === c.centre);
      if (!centre) return [];
      const set = (radius: number) => as({ ...drawing, circles: swap(drawing.circles, i, { ...c, radius: tidy(Math.max(unit, radius)) }) });
      return [{
        id: `radius-${i}`, ...place({ x: centre.x + c.radius * Math.SQRT1_2, y: centre.y + c.radius * Math.SQRT1_2 }), name: `Size of the circle around ${c.centre}`, value: `radius ${c.radius}`,
        move: (to) => {
          const middle = place(centre);
          return set(Math.round(Math.hypot(to.x - middle.x, to.y - middle.y) / view.scale / unit) * unit);
        },
        nudge: (dx, dy) => set(c.radius + (dx || dy) * unit),
      }];
    }),
  ];
}

const circuitHandles = (circuit: Circuit, spots: Spot[]) => circuit.components.map((c, i): Handle => ({ id: `component-${i}`, ...spots[i], name: `${c.kind}${c.label ? ` ${c.label}` : ""}`, value: "" }));

export function handlesOf(figure: Figure, view?: View): Handle[] {
  switch (figure.kind) {
    case "graph":
      return graphHandles(figure.of);
    case "chart":
      return chartHandles(figure.of);
    case "drawing":
      return drawingHandles(figure.of, view ?? sheetOf(figure).view!);
    case "circuit":
      return circuitHandles(figure.of, sheetOf(figure).spots ?? []);
    case "equations":
      return [];
    case "extra":
      return drawExtra(figure.of).grips.map(({ set, nudge, ...grip }) => ({
        ...grip,
        move: set && ((to) => ({ kind: "extra", of: set(to) })),
        nudge: nudge && ((dx, dy) => ({ kind: "extra", of: nudge(dx, dy) })),
      }));
    case "picture":
      return pictureHandles(figure.of);
  }
}

export function pointAt(graph: Graph, spot: Spot, line: number): Graph | undefined {
  const { f, side, read } = graphTools(graph);
  if (spot.x < f.left - 6 || spot.x > f.left + f.width + 6 || spot.y < f.top - 6 || spot.y > f.bottom + 6) return;
  const target = graph.series[line];
  if (!target || target.points.length >= 40) return;
  const at = read(spot, side(target.right));
  if (target.points.some((p) => p.x === at.x && (p.y === at.y || target.join.endsWith("curve")))) return;
  const ordered = target.points.every((p, i) => !i || p.x >= target.points[i - 1].x);
  const place = ordered && target.join !== "points" ? target.points.findIndex((p) => p.x > at.x) : -1;
  const points = place < 0 ? [...target.points, at] : [...target.points.slice(0, place), at, ...target.points.slice(place)];
  return { ...graph, series: swap(graph.series, line, { ...target, points }) };
}
