import { circle, point, wedge, type Art, type Letter, type Shape } from "../art";
import type { PaperContent } from "@/lib/papers/types";
import { plainLabel } from "../kit";

export const INK = "#15191C";
export const RED = "#D3101E";
export const TINT = "#E6E9EB";
export const DONE = "#B9C0C4";

export type Turn = { number: number; name: string; from: number; to: number; start: number; finish: number };

export function turns(c: PaperContent): Turn[] {
  const own = c.questions.map((q) => q.parts.reduce((sum, p) => sum + p.marks, 0));
  const total = own.reduce((a, b) => a + b, 0) || 1;
  let marks = 0;
  return c.questions.map((q, i) => {
    const from = marks / total;
    marks += own[i];
    const to = marks / total;
    return { number: q.number, name: `${q.number}`, from, to, start: Math.round(from * c.minutes), finish: Math.round(to * c.minutes) };
  });
}

export function hours(c: PaperContent): Turn[] {
  const [only, ...others] = c.questions;
  if (!only || others.length || only.parts.length < 2) return turns(c);
  return turns({ ...c, questions: only.parts.map((p, i) => ({ ...only, number: i + 1, parts: [p] })) }).map((t, i) => ({ ...t, name: plainLabel(only.parts[i].label) }));
}

function spoke(cx: number, cy: number, inner: number, outer: number, turn: number) {
  const [[x1, y1], [x2, y2]] = [point(cx, cy, inner, turn), point(cx, cy, outer, turn)];
  return `M${x1} ${y1} L${x2} ${y2}`;
}

export function face(all: Turn[], minutes: number, size: number): Art {
  const mid = size / 2;
  const s = size / 268;
  const rim = mid - 17;
  const inside = rim - 4 * s;
  const shapes: Shape[] = [{ d: circle(mid, mid, rim), fill: "#FFFFFF" }];
  all.forEach((t, i) => {
    const plain = i % 2 === 0 || (all.length > 1 && all.length % 2 === 1 && i === all.length - 1);
    if (!plain) shapes.push({ d: wedge(mid, mid, inside, t.from, t.to), fill: TINT });
  });
  const every = minutes <= 75 ? 1 : 5;
  for (let m = 0; m < minutes; m += every) shapes.push({ d: spoke(mid, mid, inside - 6 * s, inside, m / minutes), stroke: INK, width: s });
  for (const t of all) shapes.push({ d: spoke(mid, mid, inside - 15 * s, inside, t.from), stroke: INK, width: 4 * s });
  shapes.push({ d: circle(mid, mid, rim), stroke: INK, width: 8 * s });
  shapes.push({ d: spoke(mid, mid, 0, inside - 34 * s, 0), stroke: RED, width: 4 * s });
  const [, y] = point(mid, mid, inside - 41 * s, 0);
  shapes.push({ d: circle(mid, y, 9 * s), fill: RED }, { d: circle(mid, mid, 7 * s), fill: RED });
  const letters: Letter[] = [];
  for (const t of all) {
    const share = t.to - t.from;
    const large = Math.min(27 * s, Math.max(9, share * Math.PI * 2 * (inside * 0.62) * 0.62));
    const [x, down] = point(mid, mid, inside * 0.68, (t.from + t.to) / 2);
    letters.push({ x, y: down + large * 0.35, text: t.name, size: large, fill: INK, heavy: true });
    if (share * Math.PI * 2 * mid > 15) {
      const [ox, oy] = point(mid, mid, rim + 4 * s + 8, t.from);
      letters.push({ x: ox, y: oy + 3.3, text: `${t.start || minutes}`, size: 9.4, fill: INK });
    }
  }
  return { width: size, height: size, shapes, letters };
}

export function small(turn: Turn, size: number): Art {
  const mid = size / 2;
  const rim = mid - 2;
  const shapes: Shape[] = [{ d: circle(mid, mid, rim), fill: "#FFFFFF" }];
  if (turn.from > 0) shapes.push({ d: wedge(mid, mid, rim, 0, turn.from), fill: TINT });
  if (turn.to > turn.from) shapes.push({ d: wedge(mid, mid, rim, turn.from, turn.to), fill: RED });
  for (let i = 0; i < 12; i++) shapes.push({ d: spoke(mid, mid, rim - (i % 3 ? 4 : 6), rim, i / 12), stroke: INK, width: i % 3 ? 0.8 : 1.6 });
  shapes.push({ d: circle(mid, mid, rim), stroke: INK, width: 3 });
  return { width: size, height: size, shapes };
}
