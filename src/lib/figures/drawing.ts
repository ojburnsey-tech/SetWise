import { circle, line, type Shape } from "@/lib/designs/art";
import { INK, TEXT, letter, type Sheet, type View } from "./plot";
import type { Drawing } from "./types";
import { widthOf } from "./widths";

type Spot = { x: number; y: number };

const FULL = Math.PI * 2;
const at = (value: number) => Number(value.toFixed(2));
export const bearing = (from: Spot, to: Spot) => Math.atan2(to.y - from.y, to.x - from.x);
const turn = (angle: number) => ((angle % FULL) + FULL) % FULL;

export function drawnAngle(a: Spot, from: Spot, to: Spot) {
  const gap = turn(bearing(a, to) - bearing(a, from));
  return (Math.min(gap, FULL - gap) * 180) / Math.PI;
}

export const degrees = (label: string) => {
  const found = /^\s*(\d+(?:\.\d+)?)\s*°\s*$/.exec(label);
  return found ? Number(found[1]) : undefined;
};

function sweep(centre: Spot, radius: number, from: number, size: number) {
  const parts = Math.max(1, Math.ceil(Math.abs(size) / (Math.PI / 4)));
  const each = size / parts;
  const reach = (4 / 3) * Math.tan(each / 4) * radius;
  const spot = (angle: number) => ({ x: centre.x + radius * Math.cos(angle), y: centre.y - radius * Math.sin(angle) });
  const start = spot(from);
  let d = `M${at(start.x)} ${at(start.y)}`;
  for (let i = 0; i < parts; i++) {
    const [a, b] = [from + each * i, from + each * (i + 1)];
    const [p, q] = [spot(a), spot(b)];
    d += ` C${at(p.x - Math.sin(a) * reach)} ${at(p.y - Math.cos(a) * reach)} ${at(q.x + Math.sin(b) * reach)} ${at(q.y + Math.cos(b) * reach)} ${at(q.x)} ${at(q.y)}`;
  }
  return d;
}

function arrow(from: Spot, to: Spot): Shape[] {
  const angle = Math.atan2(to.y - from.y, to.x - from.x);
  const wing = (side: number) => `${at(to.x - 8 * Math.cos(angle + side))} ${at(to.y - 8 * Math.sin(angle + side))}`;
  const stop = { x: to.x - 6 * Math.cos(angle), y: to.y - 6 * Math.sin(angle) };
  return [{ d: line(from.x, from.y, stop.x, stop.y), stroke: INK, width: 1.3 }, { d: `M${at(to.x)} ${at(to.y)} L${wing(0.4)} L${wing(-0.4)} Z`, fill: INK }];
}

type Block = { x1: number; y1: number; x2: number; y2: number };

function crosses(a: Spot, b: Spot, r: Block) {
  let [low, high] = [0, 1];
  for (const [from, move, least, most] of [[a.x, b.x - a.x, r.x1, r.x2], [a.y, b.y - a.y, r.y1, r.y2]]) {
    if (Math.abs(move) < 1e-9) {
      if (from < least || from > most) return false;
      continue;
    }
    const [p, q] = [(least - from) / move, (most - from) / move];
    low = Math.max(low, Math.min(p, q));
    high = Math.min(high, Math.max(p, q));
  }
  return low <= high;
}

function placer(edges: [Spot, Spot][], sheet: Sheet) {
  const taken: Block[] = [];
  return (text: string, options: Spot[], heavy = false) => {
    const half = (widthOf(text, TEXT) * (heavy ? 1.12 : 1)) / 2;
    const block = ({ x, y }: Spot, pad = 0) => ({ x1: x - half - pad, y1: y - 4 - pad, x2: x + half + pad, y2: y + 4 + pad });
    const cost = (spot: Spot) => {
      const r = block(spot, 0.5);
      return edges.filter(([a, b]) => crosses(a, b, r)).length * 2 + taken.filter((t) => t.x1 < r.x2 && t.x2 > r.x1 && t.y1 < r.y2 && t.y2 > r.y1).length * 5;
    };
    const best = options.reduce((kept, spot) => (cost(spot) < cost(kept) ? spot : kept));
    taken.push(block(best));
    sheet.letters.push(letter(text, best.x, best.y + 3.2, heavy ? { heavy } : {}));
  };
}

export function drawingSheet(drawing: Drawing, view?: View): Sheet {
  const sheet: Sheet = { shapes: [], letters: [] };
  const raw = new Map(drawing.points.map((p) => [p.name, p]));
  const far = drawing.arcs.flatMap(({ centre, from, to }) => {
    const [c, a, b] = [raw.get(centre)!, raw.get(from)!, raw.get(to)!];
    const start = bearing(c, a);
    const size = turn(bearing(c, b) - start) || FULL;
    const radius = Math.hypot(a.x - c.x, a.y - c.y);
    return Array.from({ length: 25 }, (_, i) => ({ x: c.x + radius * Math.cos(start + (size * i) / 24), y: c.y + radius * Math.sin(start + (size * i) / 24) }));
  });
  const extent: Spot[] = [
    ...drawing.points,
    ...drawing.notes,
    ...far,
    ...drawing.circles.flatMap(({ centre, radius }) => {
      const c = raw.get(centre)!;
      return [{ x: c.x - radius, y: c.y - radius }, { x: c.x + radius, y: c.y + radius }];
    }),
  ];
  const [minX, maxX] = [Math.min(...extent.map((p) => p.x)), Math.max(...extent.map((p) => p.x))];
  const [minY, maxY] = [Math.min(...extent.map((p) => p.y)), Math.max(...extent.map((p) => p.y))];
  sheet.view = view ?? { minX, maxY, scale: Math.min(240 / (maxX - minX || 1), 170 / (maxY - minY || 1)) };
  const { scale } = sheet.view;
  const place = (p: Spot) => ({ x: (p.x - sheet.view!.minX) * scale, y: (sheet.view!.maxY - p.y) * scale });
  const spot = (name: string) => place(raw.get(name)!);
  const used = drawing.points.filter((p) => drawing.lines.some((l) => l.from === p.name || l.to === p.name));
  const body = (used.length ? used : drawing.points).map(place);
  const middle = { x: body.reduce((sum, p) => sum + p.x, 0) / (body.length || 1), y: body.reduce((sum, p) => sum + p.y, 0) / (body.length || 1) };

  const curved = (centre: Spot, radius: number, start = 0, size = FULL): [Spot, Spot][] => {
    const on = (i: number) => ({ x: centre.x + radius * Math.cos(start + (size * i) / 36), y: centre.y - radius * Math.sin(start + (size * i) / 36) });
    return Array.from({ length: 36 }, (_, i) => [on(i), on(i + 1)]);
  };
  const put = placer([
    ...drawing.lines.map((l): [Spot, Spot] => [spot(l.from), spot(l.to)]),
    ...drawing.circles.flatMap((o) => curved(spot(o.centre), o.radius * scale)),
    ...drawing.arcs.flatMap(({ centre, from, to }) => {
      const [c, a, b] = [raw.get(centre)!, raw.get(from)!, raw.get(to)!];
      return curved(place(c), Math.hypot(a.x - c.x, a.y - c.y) * scale, bearing(c, a), turn(bearing(c, b) - bearing(c, a)) || FULL);
    }),
  ], sheet);
  for (const note of drawing.notes) put(note.text.trim(), [place(note)]);

  for (const names of drawing.shaded) sheet.shapes.push({ d: `${names.map((name, i) => `${i ? "L" : "M"}${at(spot(name).x)} ${at(spot(name).y)}`).join(" ")} Z`, fill: "#DDDDDD" });
  for (const { centre, radius } of drawing.circles) {
    const c = spot(centre);
    sheet.shapes.push({ d: circle(c.x, c.y, radius * scale), stroke: INK, width: 1.3 });
  }
  for (const { centre, from, to } of drawing.arcs) {
    const [c, a, b] = [raw.get(centre)!, raw.get(from)!, raw.get(to)!];
    const start = bearing(c, a);
    sheet.shapes.push({ d: sweep(place(c), Math.hypot(a.x - c.x, a.y - c.y) * scale, start, turn(bearing(c, b) - start) || FULL), stroke: INK, width: 1.3 });
  }
  const taken: Record<string, number> = {};
  for (const { at: name, from, to, label } of drawing.angles) {
    const [p, a, b] = [raw.get(name)!, raw.get(from)!, raw.get(to)!];
    const c = place(p);
    let start = bearing(p, a);
    let size = turn(bearing(p, b) - start);
    const wanted = degrees(label);
    if (size > Math.PI !== (wanted !== undefined && wanted > 180)) {
      start = bearing(p, b);
      size = FULL - size;
    }
    const shortest = Math.min(...[a, b].map((q) => Math.hypot(q.x - p.x, q.y - p.y) * scale));
    if (wanted === 90) {
      const side = Math.min(9, shortest / 3);
      const corner = (angle: number, reach: number) => ({ x: c.x + reach * Math.cos(angle), y: c.y - reach * Math.sin(angle) });
      const [one, two, three] = [corner(start, side), corner(start + size / 2, side * Math.SQRT2), corner(start + size, side)];
      sheet.shapes.push({ d: `${line(one.x, one.y, two.x, two.y)} L${at(three.x)} ${at(three.y)}`, stroke: INK, width: 0.9 });
      continue;
    }
    const radius = Math.min(16 + 5 * (taken[name] ?? 0), shortest / 2);
    taken[name] = (taken[name] ?? 0) + 1;
    sheet.shapes.push({ d: sweep(c, radius, start, size), stroke: INK, width: 0.9 });
    if (!label.trim()) continue;
    const half = widthOf(label.trim(), TEXT) / 2;
    const mid = start + size / 2;
    const narrow = size < Math.PI / 2 ? Math.min(60, (Math.hypot(half * Math.abs(Math.sin(mid)), 4.5 * Math.abs(Math.cos(mid))) + 3) / Math.tan(size / 2)) : 0;
    const reach = Math.max(radius + 3 + Math.abs(Math.cos(mid)) * half + Math.abs(Math.sin(mid)) * 4.5, narrow);
    put(label.trim(), [0, 4, 8, 12, 18, 24].map((extra) => ({ x: c.x + (reach + extra) * Math.cos(mid), y: c.y - (reach + extra) * Math.sin(mid) })));
  }
  for (const p of drawing.points) {
    const c = place(p);
    const ends = drawing.lines.flatMap((l) => (l.from === p.name ? [l.to] : l.to === p.name ? [l.from] : []));
    const heads = drawing.lines.some((l) => l.style === "arrow" && (l.from === p.name || l.to === p.name));
    const round = drawing.circles.some((o) => o.centre === p.name);
    if ((!ends.length || round) && p.labelled) sheet.shapes.push({ d: circle(c.x, c.y, 1.8), fill: INK });
    if (!p.labelled) continue;
    const pull = ends.map(spot).reduce((sum, e) => {
      const length = Math.hypot(e.x - c.x, e.y - c.y) || 1;
      return { x: sum.x + (e.x - c.x) / length, y: sum.y + (e.y - c.y) / length };
    }, { x: 0, y: 0 });
    let away = { x: -pull.x, y: -pull.y };
    if (Math.hypot(away.x, away.y) < 0.15) {
      const centre = drawing.circles.map((o) => ({ o, c: spot(o.centre) })).find(({ o, c: q }) => o.centre !== p.name && Math.abs(Math.hypot(c.x - q.x, c.y - q.y) - o.radius * scale) < 1.5);
      const first = ends.length ? spot(ends[0]) : undefined;
      if (centre) away = { x: c.x - centre.c.x, y: c.y - centre.c.y };
      else if (first) {
        away = { x: -(first.y - c.y), y: first.x - c.x };
        if (away.x * (c.x - middle.x) + away.y * (c.y - middle.y) < 0) away = { x: -away.x, y: -away.y };
      } else away = { x: 1, y: -1 };
    }
    const start = Math.atan2(away.y, away.x);
    const half = (widthOf(p.name, TEXT) * 1.12) / 2;
    const turns = [0, 0.5, -0.5, 0.8, -0.8, 1.6, -1.6, 2.2, -2.2, Math.PI];
    put(p.name, [0, 6].flatMap((extra) => turns.map((by) => {
      const [ux, uy] = [Math.cos(start + by), Math.sin(start + by)];
      const reach = extra + (heads ? 6 : 4) + Math.abs(ux) * half + Math.abs(uy) * 4.5;
      return { x: c.x + ux * reach, y: c.y + uy * reach };
    })), true);
  }
  for (const { from, to, label, style } of drawing.lines) {
    const [a, b] = [spot(from), spot(to)];
    if (style === "arrow") sheet.shapes.push(...arrow(a, b));
    else sheet.shapes.push({ d: line(a.x, a.y, b.x, b.y), stroke: INK, width: 1.3, dash: style === "dashed" ? "5 3" : undefined });
    if (!label.trim()) continue;
    const length = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    let [nx, ny] = [-(b.y - a.y) / length, (b.x - a.x) / length];
    const centre = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
    const along = [0.5, 0.42, 0.58, 0.34, 0.66, 0.26, 0.74];
    const away = nx * (centre.x - middle.x) + ny * (centre.y - middle.y);
    if (away < -0.5 || (Math.abs(away) <= 0.5 && (ny > 0.01 || (Math.abs(ny) <= 0.01 && nx < 0)))) [nx, ny] = [-nx, -ny];
    const half = widthOf(label.trim(), TEXT) / 2;
    const reach = 4 + Math.abs(nx) * half + Math.abs(ny) * 4.5;
    put(label.trim(), along.flatMap((t) => [1, -1].map((side) => ({ x: a.x + (b.x - a.x) * t + side * nx * reach, y: a.y + (b.y - a.y) * t + side * ny * reach }))));
  }
  const measured = drawing.lines.some((l) => /\d/.test(l.label)) || drawing.angles.some((a) => a.label.trim() && degrees(a.label) !== 90);
  if (!drawing.accurate && measured) {
    const low = Math.max((maxY - minY) * scale, ...sheet.letters.map((l) => l.y));
    sheet.letters.push(letter("Not to scale", Math.max((maxX - minX) * scale, 60), low + 18, { size: 8, anchor: "end" }));
  }
  return sheet;
}
