import { arc, box, circle, curve, line, point, type Shape } from "@/lib/designs/art";
import { INK, cross, groupLabel, letter, ticklabel, ticks, type Sheet } from "../plot";
import type { Axis } from "../types";
import { widthOf } from "../widths";
import { swap, tidy, type Drawn } from "./charts";
import type { Apparatus, Atom, Boxes, Extra, Grip, Scale, Solid, Venn } from "./types";

const EDGE = { stroke: INK, width: 1.2 };
const WATER = "#D3D3D3";
const PLACE = 5;
const blank = (): Drawn => ({ sheet: { shapes: [], letters: [] }, grips: [] });
const snap = (value: number) => Math.min(2000, Math.max(-2000, Math.round(value / PLACE) * PLACE));

const oval = (cx: number, cy: number, rx: number, ry: number, half?: "top" | "bottom") => {
  const k = 0.5523;
  const over = `M${cx - rx} ${cy}${curve(cx - rx, cy - ry * k, cx - rx * k, cy - ry, cx, cy - ry)}${curve(cx + rx * k, cy - ry, cx + rx, cy - ry * k, cx + rx, cy)}`;
  if (half === "top") return over;
  const under = `${curve(cx + rx, cy + ry * k, cx + rx * k, cy + ry, cx, cy + ry)}${curve(cx - rx * k, cy + ry, cx - rx, cy + ry * k, cx - rx, cy)}`;
  return half === "bottom" ? `M${cx + rx} ${cy}${under}` : `${over}${under} Z`;
};
const poly = (points: number[][], open = false) => `${points.map(([x, y], i) => `${i ? "L" : "M"}${tidy(x)} ${tidy(y)}`).join(" ")}${open ? "" : " Z"}`;

function wrapped(sheet: Sheet, text: string, x: number, y: number, width: number, heavy = false) {
  if (!text.trim()) return;
  const { lines, size } = groupLabel(text.trim(), width);
  lines.forEach((t, i) => sheet.letters.push(letter(t, x, y + 3.2 + (i - (lines.length - 1) / 2) * 10, { size, heavy })));
}

export function venn(of: Venn): Drawn {
  const { sheet } = blank();
  const three = of.sets === "3";
  const [left, right, low] = [{ x: 122, y: 90 }, { x: 198, y: 90 }, { x: 160, y: 152 }];
  const r = 64;
  sheet.shapes.push({ d: box(0, 0, 320, three ? 232 : 172), ...EDGE });
  for (const c of three ? [left, right, low] : [left, right]) sheet.shapes.push({ d: circle(c.x, c.y, r), ...EDGE });
  const name = (text: string, x: number, y: number, anchor: "start" | "end") => text.trim() && sheet.letters.push(letter(text.trim(), x, y, { anchor, heavy: true }));
  name(of.a, 92, 24, "end");
  name(of.b, 228, 24, "start");
  if (three) name(of.c, 222, 196, "start");
  const put = (key: keyof Venn, x: number, y: number, width: number) => wrapped(sheet, String(of[key]), x, y, width);
  if (three) {
    put("onlyA", 88, 78, 54);
    put("onlyB", 232, 78, 54);
    put("ab", 160, 68, 40);
    put("abc", 160, 109, 34);
    put("ac", 122, 126, 32);
    put("bc", 198, 126, 32);
    put("onlyC", 160, 184, 72);
    put("outside", 36, 210, 60);
  } else {
    put("onlyA", 92, 90, 62);
    put("ab", 160, 90, 44);
    put("onlyB", 228, 90, 62);
    put("outside", 36, 156, 60);
  }
  return { sheet, grips: [] };
}

const GATES = new Set(["AND", "OR", "NOT", "NAND", "NOR", "XOR"]);
type Placed = Boxes["boxes"][number] & { x: number; y: number; w: number; h: number; lines: string[]; size: number };

function measure(b: Boxes["boxes"][number]): Placed {
  const at = { ...b, x: b.across, y: -b.up };
  if (GATES.has(b.shape)) return { ...at, w: 40, h: 28, lines: b.text.trim() ? [b.text.trim()] : [], size: 8 };
  const { lines, size } = groupLabel(b.text, b.shape === "circle" ? 46 : 84);
  const wide = Math.max(10, ...lines.map((t) => widthOf(t, size)));
  const tall = Math.max(1, lines.length) * 10;
  if (b.shape === "circle") return { ...at, w: Math.max(26, Math.hypot(wide, tall) + 8), h: Math.max(26, Math.hypot(wide, tall) + 8), lines, size };
  if (b.shape === "diamond") return { ...at, w: wide * 1.5 + 26, h: tall * 1.7 + 24, lines, size };
  if (b.shape === "words") return { ...at, w: wide + 6, h: tall + 4, lines, size };
  return { ...at, w: wide + (b.shape === "slanted" ? 30 : 16), h: tall + 12, lines, size };
}

function outline(b: Placed): Shape[] {
  const [l, r, t, u] = [b.x - b.w / 2, b.x + b.w / 2, b.y - b.h / 2, b.y + b.h / 2];
  const white = { fill: "#FFFFFF", ...EDGE };
  switch (b.shape) {
    case "words":
      return [];
    case "box":
      return [{ d: box(l, t, b.w, b.h), ...white }];
    case "rounded": {
      const c = b.h / 2;
      return [{ d: `M${l + c} ${t} L${r - c} ${t}${curve(r - c * 0.45, t, r, t + c * 0.45, r, b.y)}${curve(r, u - c * 0.45, r - c * 0.45, u, r - c, u)} L${l + c} ${u}${curve(l + c * 0.45, u, l, u - c * 0.45, l, b.y)}${curve(l, t + c * 0.45, l + c * 0.45, t, l + c, t)} Z`, ...white }];
    }
    case "diamond":
      return [{ d: poly([[l, b.y], [b.x, t], [r, b.y], [b.x, u]]), ...white }];
    case "circle":
      return [{ d: circle(b.x, b.y, b.w / 2), ...white }];
    case "slanted":
      return [{ d: poly([[l + 9, t], [r, t], [r - 9, u], [l, u]]), ...white }];
    default: {
      const bubble = ["NOT", "NAND", "NOR"].includes(b.shape);
      const tip = bubble ? r - 6 : r;
      const body = b.shape === "NOT" ? poly([[l, t], [tip, b.y], [l, u]])
        : b.shape.endsWith("AND") ? `M${l} ${t} L${b.x} ${t}${curve(b.x + (tip - b.x) * 0.6, t, tip, t + 6, tip, b.y)}${curve(tip, u - 6, b.x + (tip - b.x) * 0.6, u, b.x, u)} L${l} ${u} Z`
          : `M${l} ${t}${curve(l + 18, t, tip - 8, t + 4, tip, b.y)}${curve(tip - 8, u - 4, l + 18, u, l, u)}${curve(l + 7, u - 9, l + 7, t + 9, l, t)} Z`;
      return [{ d: body, ...white }, ...(bubble ? [{ d: circle(r - 3, b.y, 3), ...white }] : []), ...(b.shape === "XOR" ? [{ d: `M${l - 5} ${t}${curve(l + 2, t + 9, l + 2, u - 9, l - 5, u)}`, ...EDGE }] : [])];
    }
  }
}

function edgeOf(b: Placed, to: { x: number; y: number }) {
  const [dx, dy] = [to.x - b.x, to.y - b.y];
  const far = Math.hypot(dx, dy) || 1;
  const t = b.shape === "circle" ? b.w / 2 / far
    : b.shape === "diamond" ? 1 / (Math.abs(dx) / (b.w / 2) + Math.abs(dy) / (b.h / 2) || 1)
      : Math.min(dx ? b.w / 2 / Math.abs(dx) : Infinity, dy ? b.h / 2 / Math.abs(dy) : Infinity);
  const used = Number.isFinite(t) ? Math.min(1, t) : 0;
  return { x: b.x + dx * used, y: b.y + dy * used };
}

function head(from: number[], to: number[]): Shape {
  const turn = Math.atan2(to[1] - from[1], to[0] - from[0]);
  const wing = (side: number) => [to[0] - 7 * Math.cos(turn + side), to[1] - 7 * Math.sin(turn + side)];
  return { d: poly([to, wing(0.42), wing(-0.42)]), fill: INK };
}

export function boxes(of: Boxes): Drawn {
  const { sheet, grips } = blank();
  const placed = of.boxes.map(measure);
  for (const [i, a] of of.arrows.entries()) {
    const [from, to] = [placed[a.from - 1], placed[a.to - 1]];
    if (!from || !to || from === to) continue;
    let route: number[][];
    if (GATES.has(from.shape) || GATES.has(to.shape)) {
      const inputs = of.arrows.filter((o) => o.to === a.to);
      const slot = inputs.length < 2 || !GATES.has(to.shape) ? 0 : (inputs.indexOf(a) / (inputs.length - 1) - 0.5) * 16;
      const start = [from.x + from.w / 2, from.y];
      const end = [to.x - to.w / 2 + (to.shape.endsWith("OR") ? 4 : 0), to.y + slot];
      const middle = start[0] + (end[0] - start[0]) * (0.35 + 0.3 * ((inputs.indexOf(a) + 1) % 2));
      route = [start, [middle, start[1]], [middle, end[1]], end];
    } else {
      const twin = of.arrows.some((o, k) => k !== i && o.from === a.to && o.to === a.from);
      const length = Math.hypot(to.x - from.x, to.y - from.y) || 1;
      const [ox, oy] = twin ? [(-(to.y - from.y) / length) * 5, ((to.x - from.x) / length) * 5] : [0, 0];
      const [s, e] = [edgeOf(from, to), edgeOf(to, from)];
      route = [[s.x + ox, s.y + oy], [e.x + ox, e.y + oy]];
    }
    sheet.shapes.push({ d: poly(route, true), ...EDGE, dash: a.style === "dashed" ? "4 3" : undefined });
    if (a.style !== "line") sheet.shapes.push(head(route[route.length - 2], route[route.length - 1]));
    if (a.style === "both") sheet.shapes.push(head(route[1], route[0]));
    if (!a.text.trim()) continue;
    const [p, q] = [route[Math.floor(route.length / 2) - 1], route[Math.floor(route.length / 2)]];
    const upright = Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]);
    sheet.letters.push(letter(a.text.trim(), (p[0] + q[0]) / 2 + (upright ? 5 : 0), (p[1] + q[1]) / 2 + (upright ? 3 : -5), { size: 8, anchor: upright ? "start" : "middle" }));
  }
  for (const [i, b] of placed.entries()) {
    sheet.shapes.push(...outline(b));
    const gate = GATES.has(b.shape);
    b.lines.forEach((t, k) => sheet.letters.push(letter(t, b.x, gate ? b.y + b.h / 2 + 10 : b.y + 3.2 + (k - (b.lines.length - 1) / 2) * 10, { size: b.size })));
    const set = (across: number, up: number): Extra => ({ ...of, boxes: swap(of.boxes, i, { across: snap(across), up: snap(up) }) });
    grips.push({ id: `boxes-${i}`, name: b.text.trim() || b.shape, value: "", x: b.x, y: b.y - b.h / 2, set: (to) => set(to.x, -(to.y + b.h / 2)), nudge: (dx, dy) => set(b.across + dx * PLACE, b.up + dy * PLACE) });
  }
  return { sheet, grips };
}

export const shellsOf = (text: string) => (text.trim() ? text.split(/[\s,.]+/).filter(Boolean).map(Number) : []);

export function atom(of: Atom): Drawn {
  const { sheet, grips } = blank();
  const shown = of.atoms.map((a) => {
    const all = shellsOf(a.shells);
    return of.outer ? all.slice(-1) : all;
  });
  const size = (i: number) => 20 + Math.max(1, shown[i].length) * 15;
  const bonded = of.shared > 0 && of.atoms.length > 1;
  let x = 0;
  const middles = of.atoms.map((_, i) => {
    if (i) x += size(i - 1) + size(i) + (bonded ? -18 : 34);
    return x;
  });
  for (const [i, a] of of.atoms.entries()) {
    const cx = middles[i];
    const mark = (px: number, py: number): Shape => (i % 2 ? { d: circle(px, py, 2.6), fill: INK } : cross(px, py));
    shown[i].forEach((count, k) => {
      const r = 20 + (k + 1) * 15;
      sheet.shapes.push({ d: circle(cx, 0, r), stroke: INK, width: 0.9 });
      const outermost = k === shown[i].length - 1;
      const bonds = bonded && outermost ? [...(i ? [0.75] : []), ...(i < of.atoms.length - 1 ? [0.25] : [])] : [];
      const free = Math.max(0, count - (bonds.length * of.shared) / 2);
      for (let e = 0; e < free; e++) {
        const pair = Math.floor(e / 4);
        const around = bonds.length ? (bonds.length === 1 ? bonds[0] + 0.2 + (0.6 * (e + 0.5)) / free : (e % 2 ? 0.5 : 0) + (Math.floor(e / 2) + 0.5) * 0.06 - 0.06) : count <= 8 ? (e % 4) / 4 + (pair ? 0.022 : count > 4 && e < count - 4 ? -0.022 : 0) : e / count;
        const [px, py] = point(cx, 0, r, around);
        sheet.shapes.push(mark(px, py));
      }
    });
    wrapped(sheet, a.symbol, cx, 0, 30, true);
    if (a.charge.trim()) {
      const r = size(i) + 6;
      for (const side of [-1, 1]) sheet.shapes.push({ d: poly([[cx + side * (r - 6), -r], [cx + side * r, -r], [cx + side * r, r], [cx + side * (r - 6), r]], true), ...EDGE });
      sheet.letters.push(letter(a.charge.trim().replace(/-/g, "−"), cx + r + 3, -r + 6, { anchor: "start" }));
    }
    grips.push({ id: `atoms-${i}`, name: a.symbol || `Atom ${i + 1}`, value: a.shells, x: cx, y: 0 });
    if (!bonded || i === of.atoms.length - 1) continue;
    const bond = cx + size(i) - 9;
    for (let e = 0; e < of.shared; e++) {
      const y = (e - (of.shared - 1) / 2) * 8;
      const [px] = [bond];
      sheet.shapes.push(e % 2 === i % 2 ? cross(px, y) : { d: circle(px, y, 2.6), fill: INK });
    }
  }
  return { sheet, grips };
}

export function solid(of: Solid): Drawn {
  const { sheet } = blank();
  const edge = (d: string, hidden = false) => sheet.shapes.push({ d, ...EDGE, dash: hidden ? "4 3" : undefined });
  const say = (text: string, x: number, y: number, anchor: "start" | "middle" | "end" = "middle") => text.trim() && sheet.letters.push(letter(text.trim(), x, y, { anchor }));
  const [w, h] = [120, 76];
  switch (of.shape) {
    case "cuboid":
      edge(box(0, 34, w, h));
      edge(poly([[0, 34], [44, 0], [w + 44, 0], [w, 34]], true));
      edge(poly([[w + 44, 0], [w + 44, h], [w, h + 34]], true));
      edge(poly([[44, 0], [44, h], [w + 44, h]], true), true);
      edge(line(44, h, 0, h + 34), true);
      say(of.wide, w / 2, h + 48);
      say(of.high, -6, 34 + h / 2, "end");
      say(of.deep, w + 28, h + 26, "start");
      break;
    case "prism":
      edge(poly([[0, 100], [72, 100], [36, 30]]));
      edge(poly([[36, 30], [146, 0], [182, 70], [72, 100]], true));
      edge(poly([[0, 100], [110, 70], [182, 70]], true), true);
      edge(line(110, 70, 146, 0), true);
      say(of.wide, 36, 114);
      say(of.high, 33, 82, "end");
      if (of.high.trim()) edge(line(36, 30, 36, 100), true);
      say(of.deep, 134, 98, "start");
      say(of.slant, 10, 62, "end");
      break;
    case "cylinder":
      edge(oval(60, 14, 60, 14));
      edge(oval(60, 104, 60, 14, "bottom"));
      edge(oval(60, 104, 60, 14, "top"), true);
      edge(`${line(0, 14, 0, 104)} ${line(120, 14, 120, 104)}`);
      if (of.wide.trim()) edge(line(60, 14, 120, 14));
      say(of.wide, 88, 23);
      say(of.high, 127, 62, "start");
      break;
    case "cone":
      edge(oval(60, 110, 60, 14, "bottom"));
      edge(oval(60, 110, 60, 14, "top"), true);
      edge(poly([[0, 110], [60, 0], [120, 110]], true));
      if (of.high.trim()) edge(line(60, 0, 60, 110), true);
      if (of.wide.trim()) edge(line(60, 110, 120, 110), true);
      say(of.high, 56, 74, "end");
      say(of.wide, 84, 119);
      say(of.slant, 98, 54, "start");
      break;
    case "pyramid":
      edge(poly([[0, 100], [90, 100], [134, 70], [66, 0]]));
      edge(line(66, 0, 90, 100));
      edge(poly([[0, 100], [44, 70], [134, 70]], true), true);
      edge(line(44, 70, 66, 0), true);
      if (of.high.trim()) edge(line(66, 0, 67, 85), true);
      say(of.wide, 45, 114);
      say(of.deep, 118, 94, "start");
      say(of.high, 63, 85, "end");
      say(of.slant, 106, 32, "start");
      break;
    case "sphere":
    case "hemisphere": {
      const ball = of.shape === "sphere";
      if (ball) edge(circle(58, 58, 58));
      else edge(oval(58, 58, 58, 58, "bottom"));
      edge(ball ? oval(58, 58, 58, 13, "bottom") : oval(58, 58, 58, 13));
      if (ball) edge(oval(58, 58, 58, 13, "top"), true);
      if (of.wide.trim()) edge(line(58, 58, 116, 58), ball);
      say(of.wide, 84, 67);
    }
  }
  if ([of.wide, of.high, of.deep, of.slant].some((t) => /\d/.test(t))) sheet.letters.push(letter("Not to scale", 180, 132, { size: 8, anchor: "end" }));
  return { sheet, grips: [] };
}

type Art = { w: number; h: number; shapes: Shape[] };

const stroke = (d: string, extra: Partial<Shape> = {}): Shape => ({ d, ...EDGE, ...extra });
const water = (d: string): Shape => ({ d, fill: WATER, stroke: INK, width: 0.7 });

function thing(what: Apparatus["things"][number]["what"], wet: boolean): Art {
  const soak = (d: string) => (wet ? [water(d)] : []);
  switch (what) {
    case "beaker":
      return { w: 48, h: 56, shapes: [...soak(box(-22, -30, 44, 29)), stroke("M-26 -56 L-22 -52 L-22 -1 L22 -1 L22 -52 L26 -56")] };
    case "conical flask":
      return { w: 54, h: 66, shapes: [...soak(poly([[-15.5, -26], [15.5, -26], [26, -1], [-26, -1]])), stroke("M-7 -66 L-7 -46 L-26 -1 L26 -1 L7 -46 L7 -66 M-9 -66 L-7 -66 M7 -66 L9 -66")] };
    case "round flask":
      return { w: 50, h: 72, shapes: [...soak(`${oval(0, -23, 22.5, 22, "bottom")} L22.5 -23 Z`), stroke("M-6 -72 L-6 -44.5 C-30 -40 -30 -1 0 -1 C30 -1 30 -40 6 -44.5 L6 -72 M-8 -72 L-6 -72 M6 -72 L8 -72")] };
    case "test tube":
      return { w: 16, h: 66, shapes: [...soak("M-7 -30 L7 -30 L7 -8 C7 1.3 -7 1.3 -7 -8 Z"), stroke("M-9 -66 L-7 -66 L-7 -8 C-7 1.3 7 1.3 7 -8 L7 -66 L9 -66")] };
    case "measuring cylinder":
      return { w: 32, h: 84, shapes: [...soak(box(-9, -44, 18, 40)), stroke("M-12 -84 L-9 -80 L-9 -4 L9 -4 L9 -84"), stroke(box(-16, -4, 32, 4)), stroke(Array.from({ length: 9 }, (_, i) => line(i % 2 ? 4 : 1, -12 - i * 7, 9, -12 - i * 7)).join(" "), { width: 0.7 })] };
    case "burette":
      return { w: 24, h: 126, shapes: [...soak(box(-5, -108, 10, 84)), stroke("M-5 -126 L-5 -24 L-2 -18 L-2 -8 L-1 0 L1 0 L2 -8 L2 -18 L5 -24 L5 -126"), stroke(`${box(-9, -16, 18, 4)}`, { fill: "#FFFFFF" }), stroke(Array.from({ length: 11 }, (_, i) => line(i % 5 ? 1 : -1, -32 - i * 8, 5, -32 - i * 8)).join(" "), { width: 0.7 })] };
    case "gas syringe":
      return { w: 92, h: 20, shapes: [stroke("M-46 -10 L-34 -10 M-34 -10 L-34 -19 L22 -19 M-34 -10 L-34 -1 L22 -1"), stroke(box(2, -18, 5, 16), { fill: "#BDBDBD" }), stroke("M7 -10 L44 -10 M44 -17 L44 -3"), stroke(Array.from({ length: 6 }, (_, i) => line(-28 + i * 9, -19, -28 + i * 9, -14)).join(" "), { width: 0.7 })] };
    case "funnel":
      return { w: 40, h: 46, shapes: [...soak(poly([[-14, -38], [14, -38], [3, -22], [-3, -22]])), stroke("M-20 -46 L-3 -22 L-3 0 L3 -4 L3 -22 L20 -46")] };
    case "burner":
      return { w: 32, h: 62, shapes: [stroke("M0 -62 C-9 -50 -7 -42 -4 -38 L4 -38 C7 -42 9 -50 0 -62 Z M0 -52 C-3 -46 -3 -42 0 -39 C3 -42 3 -46 0 -52 Z", { width: 0.9 }), stroke(box(-4, -38, 8, 31), { fill: "#FFFFFF" }), stroke(poly([[-14, 0], [-9, -7], [9, -7], [14, 0]]), { fill: "#FFFFFF" }), stroke("M9 -3 L22 -3")] };
    case "tripod and gauze":
      return { w: 72, h: 70, shapes: [stroke("M-32 -68 L32 -68 M-28 -68 L-34 0 M28 -68 L34 0"), stroke("M-26 -70 L26 -70", { width: 2.4, dash: "3 1.5" })] };
    case "clamp stand":
      return { w: 74, h: 134, shapes: [stroke(box(-37, -6, 60, 6), { fill: "#BDBDBD" }), stroke(box(-29, -134, 4, 128), { fill: "#FFFFFF" }), stroke(box(-31, -104, 8, 9), { fill: "#BDBDBD" }), stroke("M-23 -99.5 L16 -99.5 M16 -106 L30 -108 M16 -93 L30 -91 M16 -106 L16 -93")] };
    case "thermometer":
      return { w: 10, h: 88, shapes: [stroke("M-3 -8 L-3 -85 C-3 -89 3 -89 3 -85 L3 -8"), { d: circle(0, -4.5, 4.5), fill: INK }, stroke("M0 -6 L0 -46", { width: 1.8 }), stroke(Array.from({ length: 9 }, (_, i) => line(0.8, -18 - i * 7, 3, -18 - i * 7)).join(" "), { width: 0.6 })] };
    case "balance":
      return { w: 68, h: 28, shapes: [stroke(poly([[-34, 0], [-28, -18], [28, -18], [34, 0]]), { fill: "#FFFFFF" }), stroke(box(-15, -13, 30, 9)), stroke("M0 -18 L0 -24 M-24 -24 L24 -24 L24 -27 L-24 -27 Z")] };
    case "basin":
      return { w: 58, h: 22, shapes: [...soak("M-24 -13 L24 -13 C18 -2 8 -1 0 -1 C-8 -1 -18 -2 -24 -13 Z"), stroke("M-29 -22 L-27 -20 C-20 -2 -9 -1 0 -1 C9 -1 20 -2 27 -20 L29 -22")] };
    case "mat":
      return { w: 84, h: 5, shapes: [stroke(box(-42, -5, 84, 5), { fill: "#D9D9D9" })] };
    case "trough":
      return { w: 116, h: 42, shapes: [...soak(box(-56, -30, 112, 29)), stroke("M-56 -42 L-56 -1 L56 -1 L56 -42")] };
    case "delivery tube":
      return { w: 80, h: 58, shapes: [stroke("M-38 -30 L-38 -58 L38 -58 L38 0 M-33 -30 L-33 -53 L33 -53 L33 0"), stroke(poly([[-44, -40], [-27, -40], [-29, -30], [-42, -30]]), { fill: "#BDBDBD" })] };
    case "spring":
      return { w: 18, h: 72, shapes: [stroke(poly([[0, -72], [0, -64], ...Array.from({ length: 12 }, (_, i) => [i % 2 ? 7 : -7, -62 + i * 4.6]), [0, -8], [0, 0]], true))] };
    case "mass":
      return { w: 24, h: 30, shapes: [stroke("M0 -20 L0 -25 C-5 -28 0 -33 3 -28"), stroke(box(-12, -20, 24, 20), { fill: "#BDBDBD" })] };
  }
}

const GRAB: Partial<Record<Apparatus["things"][number]["what"], number>> = { burner: 0.22, "tripod and gauze": 0.86, thermometer: 0.3, "conical flask": 0.5, "gas syringe": 0.45, "clamp stand": -0.68, "delivery tube": 0.9, funnel: 0.2 };
const SCALED = /-?\d+(?:\.\d+)?/g;
const slide = (d: string, dx: number, dy: number) => {
  let across = true;
  return d.replace(SCALED, (n) => {
    const moved = Number(n) + (across ? dx : dy);
    across = !across;
    return String(tidy(moved));
  });
};

export function apparatus(of: Apparatus): Drawn {
  const { sheet, grips } = blank();
  const all = of.things.map((t) => ({ t, art: thing(t.what, t.liquid), x: t.across, y: -t.up }));
  const right = Math.max(...all.map(({ art, x }) => x + art.w / 2));
  const labels = all.filter(({ t }) => t.text.trim()).map((a) => ({ ...a, at: a.y - a.art.h / 2 })).sort((a, b) => a.at - b.at);
  let last = -Infinity;
  for (const { art, x, y } of all) sheet.shapes.push(...art.shapes.map((s) => ({ ...s, d: slide(s.d, x, y) })));
  for (const { t, art, x, at } of labels) {
    const y = Math.max(at, last + 12);
    last = y;
    sheet.shapes.push({ d: line(x + (art.w / 2) * (GRAB[t.what] ?? 0.8), at, right + 14, y), stroke: INK, width: 0.6 });
    sheet.letters.push(letter(t.text.trim(), right + 17, y + 3.2, { anchor: "start" }));
  }
  for (const [i, { t, art, x, y }] of all.entries()) {
    const set = (across: number, up: number): Extra => ({ ...of, things: swap(of.things, i, { across: snap(across), up: snap(up) }) });
    grips.push({ id: `things-${i}`, name: t.text.trim() || t.what, value: "", x, y: y - art.h / 2, set: (to) => set(to.x, -(to.y + art.h / 2)), nudge: (dx, dy) => set(t.across + dx * PLACE, t.up + dy * PLACE) });
  }
  return { sheet, grips };
}

export function scale(of: Scale): Drawn {
  const { sheet, grips } = blank();
  const axis: Axis = { label: "", min: of.min, max: of.max, step: of.step };
  const all = ticks(axis);
  const count = (all.length - 1) * of.parts;
  const fine = Array.from({ length: count + 1 }, (_, i) => ({ part: i / count, main: i % of.parts === 0, half: of.parts % 2 === 0 && i % (of.parts / 2) === 0, text: ticklabel(all[Math.floor(i / of.parts)], axis) }));
  const share = (of.reading - of.min) / (of.max - of.min);
  const unit = of.step / of.parts;
  const set = (value: number): Extra => ({ ...of, reading: tidy(Math.min(of.max, Math.max(of.min, of.min + Math.round((value - of.min) / unit) * unit))) });
  const grip = (x: number, y: number, read: (to: { x: number; y: number }) => number): Grip => ({ id: "reading", name: "Reading", value: `${of.reading}${of.unit.trim() ? ` ${of.unit.trim()}` : ""}`, x, y, set: (to) => set(of.min + read(to) * (of.max - of.min)), nudge: (dx, dy) => set(of.reading + (dx || dy) * unit) });
  const long = (t: (typeof fine)[number]) => (t.main ? 11 : t.half ? 8 : 5);
  if (of.look === "dial") {
    const [c, r] = [90, 74];
    const turn = (part: number) => -0.36 + part * 0.72;
    sheet.shapes.push({ d: circle(c, c, 88), ...EDGE }, { d: `M${point(c, c, r, turn(0)).join(" ")}${arc(c, c, r, turn(0), turn(1))}`, stroke: INK, width: 0.9 });
    for (const t of fine) {
      const [a, b] = [point(c, c, r, turn(t.part)), point(c, c, r - long(t), turn(t.part))];
      sheet.shapes.push({ d: line(...a, ...b), stroke: INK, width: t.main ? 1.2 : 0.7 });
      const [x, y] = point(c, c, r - 21, turn(t.part));
      if (t.main) sheet.letters.push(letter(t.text, x, y + 3.2));
    }
    if (of.unit.trim()) sheet.letters.push(letter(of.unit.trim(), c, c + 34, { heavy: true, size: 11 }));
    const [x, y] = point(c, c, r - 8, turn(share));
    if (of.shown) sheet.shapes.push({ d: line(c, c, x, y), stroke: INK, width: 1.8 });
    sheet.shapes.push({ d: circle(c, c, 4), fill: INK });
    grips.push(grip(x, y, (to) => Math.min(1, Math.max(0, (Math.atan2(to.x - c, c - to.y) / (Math.PI * 2) + 0.36) / 0.72))));
  } else if (of.look === "ruler") {
    const x = (part: number) => 12 + part * 306;
    sheet.shapes.push({ d: box(0, 20, 330, 42), ...EDGE });
    for (const t of fine) {
      sheet.shapes.push({ d: line(x(t.part), 20, x(t.part), 20 + long(t) * 1.2), stroke: INK, width: t.main ? 1 : 0.7 });
      if (t.main) sheet.letters.push(letter(t.text, x(t.part), 45));
    }
    if (of.unit.trim()) sheet.letters.push(letter(of.unit.trim(), 322, 57, { anchor: "end", size: 8 }));
    if (of.shown) sheet.shapes.push({ d: line(x(share), 0, x(share), 13), ...EDGE }, head([x(share), 0], [x(share), 19]));
    grips.push(grip(x(share), 10, (to) => (to.x - 12) / 306));
  } else {
    const glass = of.look === "cylinder";
    const [top, floor, wide] = [glass ? 18 : 14, 206, glass ? 27 : 5];
    const y = (part: number) => floor - part * (floor - top - 8);
    if (of.shown) sheet.shapes.push(glass ? { d: box(-wide, y(share), wide * 2, 214 - y(share)), fill: WATER, stroke: INK, width: 0.8 } : { d: box(-2, y(share), 4, 222 - y(share)), fill: INK });
    sheet.shapes.push({ d: glass ? `M${-wide - 5} ${top - 10} L${-wide} ${top - 4} L${-wide} 214 L${wide} 214 L${wide} ${top - 10}` : `M-5 218 L-5 ${top - 4} C-5 ${top - 12} 5 ${top - 12} 5 ${top - 4} L5 218`, ...EDGE });
    if (glass) sheet.shapes.push({ d: box(-wide - 12, 214, wide * 2 + 24, 6), ...EDGE });
    else sheet.shapes.push({ d: circle(0, 226, 10), fill: INK });
    for (const t of fine) {
      sheet.shapes.push({ d: line(glass ? wide - long(t) * 1.3 : wide, y(t.part), glass ? wide : wide + long(t), y(t.part)), stroke: INK, width: t.main ? 1 : 0.7 });
      if (t.main) sheet.letters.push(letter(t.text, wide + (glass ? 5 : 15), y(t.part) + 3.2, { anchor: "start" }));
    }
    if (of.unit.trim()) sheet.letters.push(letter(of.unit.trim(), wide + 8, 4, { anchor: "start", heavy: true }));
    grips.push(grip(0, y(share), (to) => (floor - to.y) / (floor - top - 8)));
  }
  return { sheet, grips };
}
