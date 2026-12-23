import { box, line, paperTotalOf, type Art, type Letter, type Outline, type Shape } from "../art";

export const WOOD = "#F4C430";
export const INK = "#1E1E24";

export function wholeRuler(o: Outline, width: number, side: number): Art {
  const total = paperTotalOf(o);
  const unit = (width - side * 2) / total;
  const shapes: Shape[] = [{ d: box(0, 0, width, 74), fill: WOOD }, { d: box(0, 68, width, 6), fill: "#D9A814" }];
  const letters: Letter[] = [];
  const every = unit >= 13 ? 1 : unit >= 6 ? 5 : 10;
  let ticks = "";
  let longs = "";
  for (let i = 0; i <= total; i++) {
    const x = side + i * unit;
    const long = i % 5 === 0;
    if (unit >= 3 || long) {
      if (long) longs += `${line(x, 0, x, 22)} `;
      else ticks += `${line(x, 0, x, 13)} `;
    }
    if (unit >= 9 && i < total) ticks += `${line(x + unit / 2, 0, x + unit / 2, 7)} `;
    if (i % every === 0 && (i === total || total - i >= every || every === 1)) letters.push({ x, y: 34, text: `${i}`, size: every === 1 ? 9 : 11, fill: INK });
  }
  shapes.push({ d: ticks, stroke: INK, width: 0.9 });
  shapes.push({ d: longs, stroke: INK, width: 1.4 });
  let sofar = 0;
  for (let i = 0; i < o.questions.length; i++) {
    const from = side + sofar * unit;
    const wide = o.questions[i].marks * unit;
    sofar += o.questions[i].marks;
    shapes.push({ d: box(from + 1, 43, wide - 2, 17), fill: INK });
    if (wide > 11) letters.push({ x: from + wide / 2, y: 55.7, text: `${i + 1}`, size: 12, fill: WOOD, heavy: true });
  }
  return { width, height: 74, shapes, letters };
}

export function stretch(o: Outline, number: number, width: number): Art {
  let before = 0;
  for (let i = 0; i < number - 1; i++) before += o.questions[i].marks;
  const q = o.questions[number - 1];
  let most = 1;
  for (const each of o.questions) most = Math.max(most, each.marks);
  const unit = Math.min(24, (width - 16) / most);
  const wide = q.marks * unit + 16;
  const shapes: Shape[] = [{ d: box(0, 0, wide, 25), fill: WOOD }];
  const letters: Letter[] = [];
  let ticks = "";
  let split = 0;
  let longs = line(8, 0, 8, 12);
  for (const part of q.parts) {
    split += part;
    longs += ` ${line(8 + split * unit, 0, 8 + split * unit, 12)}`;
  }
  const every = unit >= 11 ? 1 : 2;
  for (let i = 0; i <= q.marks; i++) {
    const x = 8 + i * unit;
    ticks += `${line(x, 0, x, 7)} `;
    if (i < q.marks) ticks += `${line(x + unit / 2, 0, x + unit / 2, 3.8)} `;
    if (i % every === 0 || i === q.marks) if (i === q.marks || every === 1 || q.marks - i >= 2) letters.push({ x, y: 21, text: `${before + i}`, size: 8, fill: INK });
  }
  shapes.push({ d: ticks, stroke: INK, width: 0.8 });
  shapes.push({ d: longs, stroke: INK, width: 1.6 });
  return { width: wide, height: 25, shapes, letters };
}
