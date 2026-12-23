import { box, circle, line, point, scatter, type Art, type Letter, type Outline, type Shape } from "../art";

export const NIGHT = "#141B4D";
export const GOLD = "#F7D774";
const FAINT = "#7C86C9";

function star(x: number, y: number, r: number, points: number) {
  let d = "";
  for (let i = 0; i < points * 2; i++) {
    const [px, py] = point(x, y, i % 2 === 0 ? r : r * 0.34, i / (points * 2));
    d += `${i === 0 ? "M" : " L"}${px} ${py}`;
  }
  return `${d} Z`;
}

function places(o: Outline, x: number, y: number, w: number, h: number) {
  const count = o.questions.length;
  const out: { x: number; y: number }[] = [];
  for (let i = 0; i < count; i++) {
    const along = count === 1 ? 0.5 : i / (count - 1);
    const wave = Math.sin(i * 2.15 + 0.9) * 0.36 + (scatter(i * 3 + o.questions[i].marks) - 0.5) * 0.24;
    out.push({ x: x + w * along, y: y + h * (0.5 + wave) });
  }
  return out;
}

export function sky(o: Outline, width: number, height: number, top: number): Art {
  const shapes: Shape[] = [{ d: box(0, 0, width, height), fill: NIGHT }];
  const letters: Letter[] = [];
  let dust = "";
  let bright = "";
  for (let i = 1; i < 190; i++) {
    const d = `${circle(scatter(i) * width, scatter(i + 500) * height, 0.35 + scatter(i + 900) * 0.75)} `;
    if (i % 6 === 0) bright += d;
    else dust += d;
  }
  shapes.push({ d: dust, fill: FAINT });
  shapes.push({ d: bright, fill: "#FFFFFF" });
  const at = places(o, 74, top, width - 148, height - top - 40);
  let most = 1;
  for (const q of o.questions) most = Math.max(most, q.marks);
  let joined = "";
  for (let i = 1; i < at.length; i++) joined += `${line(at[i - 1].x, at[i - 1].y, at[i].x, at[i].y)} `;
  if (joined !== "") shapes.push({ d: joined, stroke: "#AEB6EA", width: 1 });
  for (let i = 0; i < at.length; i++) {
    const r = 8 + 13 * Math.sqrt(o.questions[i].marks / most);
    shapes.push({ d: circle(at[i].x, at[i].y, r * 0.8), fill: NIGHT });
    shapes.push({ d: star(at[i].x, at[i].y, r, 8), fill: GOLD });
    letters.push({ x: at[i].x, y: at[i].y + r + 14, text: `${i + 1}`, size: 13, fill: "#FFFFFF", heavy: true });
  }
  return { width, height, shapes, letters };
}

export function chart(o: Outline, number: number, width: number, height: number): Art {
  const shapes: Shape[] = [{ d: box(0, 0, width, height), fill: NIGHT }];
  const at = places(o, 11, 6, width - 22, height - 12);
  let joined = "";
  for (let i = 1; i < at.length; i++) joined += `${line(at[i - 1].x, at[i - 1].y, at[i].x, at[i].y)} `;
  if (joined !== "") shapes.push({ d: joined, stroke: FAINT, width: 0.8 });
  for (let i = 0; i < at.length; i++) if (i + 1 !== number) shapes.push({ d: circle(at[i].x, at[i].y, 1.7), fill: "#FFFFFF" });
  if (number <= at.length) shapes.push({ d: star(at[number - 1].x, at[number - 1].y, 9, 8), fill: GOLD });
  return { width, height, shapes };
}
