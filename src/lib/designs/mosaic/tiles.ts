import type { PaperContent } from "@/lib/papers/types";
import { arc, circle, point, type Art, type Shape } from "../art";

export const INK = "#16213A";
export const BLUSH = "#F5B8C4";
export const JADE = "#1F8A70";
export const GOLD = "#F2B632";

const PAIRS = [[JADE, BLUSH], [INK, GOLD], [BLUSH, INK], [GOLD, JADE], [INK, BLUSH], [JADE, GOLD]];

const TURNED = [[0, 0], [1, 0], [1, 1], [0, 1]];

function quarter(x: number, y: number, s: number, r: number, corner: number) {
  const [cx, cy] = [x + TURNED[corner][0] * s, y + TURNED[corner][1] * s];
  const from = 0.25 + corner * 0.25;
  const [px, py] = point(cx, cy, r, from);
  return `M${cx} ${cy} L${px} ${py}${arc(cx, cy, r, from, from + 0.25)} Z`;
}

function half(x: number, y: number, s: number, side: number) {
  const [cx, cy] = [[x + s / 2, y], [x + s, y + s / 2], [x + s / 2, y + s], [x, y + s / 2]][side];
  const [px, py] = point(cx, cy, s / 2, 0.25 + side * 0.25);
  return `M${px} ${py}${arc(cx, cy, s / 2, 0.25 + side * 0.25, 0.75 + side * 0.25)} Z`;
}

const box = (x: number, y: number, w: number, h: number) => `M${x} ${y} L${x + w} ${y} L${x + w} ${y + h} L${x} ${y + h} Z`;

function motif(kind: number, x: number, y: number, s: number, turn: number, ground: string, figure: string): Shape[] {
  const paint = (d: string, fill = figure) => ({ d, fill });
  const base = paint(box(x, y, s + 0.3, s + 0.3), ground);
  if (kind === 0) return [base, paint(quarter(x, y, s, s, turn))];
  if (kind === 1) return [base, paint(half(x, y, s, turn)), paint(half(x, y, s, (turn + 2) % 4))];
  if (kind === 2) return [base, paint(circle(x + s / 2, y + s / 2, s * 0.36))];
  if (kind === 3) return [base, paint(quarter(x, y, s, s, turn)), paint(quarter(x, y, s, s * 0.66, turn), ground), paint(quarter(x, y, s, s * 0.33, turn))];
  if (kind === 4) {
    const corners = TURNED.map(([a, b]) => `${x + a * s} ${y + b * s}`);
    return [base, paint(`M${corners[turn]} L${corners[(turn + 1) % 4]} L${corners[(turn + 2) % 4]} Z`)];
  }
  if (kind === 5) return [base, ...[0, 1, 2, 3].map((corner) => paint(quarter(x, y, s, s / 2, corner)))];
  if (kind === 6) return [base, ...[0, 1].map((i) => (turn % 2 ? paint(box(x + s * (0.25 * (i * 2) + 0.125), y, s / 4, s)) : paint(box(x, y + s * (0.25 * (i * 2) + 0.125), s, s / 4))))];
  return [base, paint(half(x, y, s, turn)), paint(circle(x + s / 2, y + s / 2, s * 0.13), ground === INK ? GOLD : ground)];
}

export function tileAt(number: number, x: number, y: number, s: number, turn = 0) {
  const i = number - 1;
  const [ground, figure] = PAIRS[(i + Math.floor(i / 24)) % PAIRS.length];
  return motif(i % 8, x, y, s, turn, ground, figure);
}

export const tile = (number: number, size: number): Art => ({ width: size, height: size, shapes: tileAt(number, 0, 0, size) });

export function wall(c: PaperContent, across: number, down: number, size: number): Art {
  const cells = across * down;
  const own = c.questions.map((q) => ({ number: q.number, marks: q.parts.reduce((sum, p) => sum + p.marks, 0) }));
  const total = own.reduce((sum, q) => sum + q.marks, 0) || 1;
  const shapes: Shape[] = [];
  let sofar = 0;
  let cell = 0;
  for (const q of own) {
    sofar += q.marks;
    for (; cell < Math.round((sofar / total) * cells); cell++) {
      const [row, column] = [Math.floor(cell / across), cell % across];
      shapes.push(...tileAt(q.number, column * size, row * size, size, (row * 2 + column) % 4));
    }
  }
  return { width: across * size, height: down * size, shapes };
}
