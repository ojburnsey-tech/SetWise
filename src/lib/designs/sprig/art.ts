import { curve, paperTotalOf, type Art, type Letter, type Outline, type Shape } from "../art";

export const STEM = "#2F6B40";
export const LEAVES = ["#3E7C4F", "#86A94B", "#C9743A", "#5B8F8B", "#B9A13A", "#A4476A"];

export function leaf(x: number, y: number, length: number, turn: number) {
  const [ax, ay] = [Math.cos(turn), Math.sin(turn)];
  const [ox, oy] = [-ay, ax];
  const at = (along: number, out: number) => [x + (ax * along + ox * out) * length, y + (ay * along + oy * out) * length];
  const [x1, y1] = at(0.25, 0.3);
  const [x2, y2] = at(0.7, 0.32);
  const [tx, ty] = at(1, 0);
  const [x3, y3] = at(0.7, -0.32);
  const [x4, y4] = at(0.25, -0.3);
  return `M${x.toFixed(2)} ${y.toFixed(2)}${curve(x1, y1, x2, y2, tx, ty)}${curve(x3, y3, x4, y4, x, y)} Z `;
}

export function branch(o: Outline, width: number, height: number, upto: number, bend: number): Art {
  const total = paperTotalOf(o);
  const shapes: Shape[] = [];
  const letters: Letter[] = [];
  const numbered = upto === 0;
  const start = 6;
  const unit = (width - start - 30) / total;
  const reach = Math.min(height * (numbered ? 0.36 : 0.42), Math.max(unit * 1.75, 9));
  const middle = height * (numbered ? 0.46 : 0.5);
  const y = (x: number) => middle + Math.sin((x / width) * Math.PI * 2 + 0.6) * bend;
  let last = o.questions.length;
  if (upto > 0) last = upto;
  let marks = 0;
  for (let i = 0; i < last; i++) marks += o.questions[i].marks;
  const end = start + marks * unit + 4;
  let d = `M0 ${y(0).toFixed(2)}`;
  for (let i = 1; i <= 40; i++) d += ` L${((end * i) / 40).toFixed(2)} ${y((end * i) / 40).toFixed(2)}`;
  shapes.push({ d, stroke: STEM, width: numbered ? 2.4 : 1.6 });
  let n = 0;
  for (let q = 0; q < last; q++) {
    let leaves = "";
    const from = start + n * unit;
    for (let i = 0; i < o.questions[q].marks; i++) {
      const x = start + (n + 0.4) * unit;
      const slope = Math.atan2(y(x + 1) - y(x), 1);
      const up = n % 2 === 0 ? -1 : 1;
      leaves += leaf(x, y(x), reach * (0.92 + 0.12 * Math.sin(n * 2.3)), slope + up * 0.92);
      n += 1;
    }
    const now = numbered || q === last - 1;
    shapes.push({ d: leaves, fill: now ? LEAVES[q % LEAVES.length] : "#D5DFCF" });
    if (numbered) letters.push({ x: (from + start + n * unit) / 2, y: Math.min(height - 3, y((from + start + n * unit) / 2) + reach + 20), text: `${q + 1}`, size: 13, fill: STEM, heavy: true });
  }
  return { width, height, shapes, letters };
}
