import { box, circle, type Art, type Letter, type Outline, type Shape } from "../art";

export const NIGHT = "#241B3D";
export const SUNSET = "#F26B3A";
export const LAMP = "#FFD56B";
const TINTS = ["#241B3D", "#3A2A5C", "#5A2F5E"];

type Block = { across: number; rows: number; wide: number; tall: number };

function plan(marks: number, pane: number, between: number): Block {
  const across = marks > 12 ? 4 : marks > 5 ? 3 : 2;
  const rows = Math.ceil(marks / across);
  return { across, rows, wide: across * pane + (across + 1) * between, tall: rows * (pane * 1.3 + between) + between };
}

function building(out: Shape[], number: number, marks: number, x: number, ground: number, pane: number, between: number) {
  const b = plan(marks, pane, between);
  const roof = pane * 0.9;
  const top = ground - b.tall - roof;
  const ink = TINTS[(number - 1) % TINTS.length];
  const kind = (number - 1) % 5;
  out.push({ d: box(x, top + roof, b.wide, b.tall), fill: ink });
  if (kind === 0) out.push({ d: `M${x} ${top + roof + 0.3} L${x + b.wide / 2} ${top - roof * 0.7} L${x + b.wide} ${top + roof + 0.3} Z`, fill: ink });
  if (kind === 1) out.push({ d: `${box(x + b.wide * 0.18, top + roof * 0.4, b.wide * 0.64, roof * 0.7)} ${box(x + b.wide / 2 - 0.8, top - roof * 1.3, 1.6, roof * 2)}`, fill: ink });
  if (kind === 2) out.push({ d: `M${x} ${top + roof + 0.3} L${x} ${top - roof * 0.2} L${x + b.wide} ${top + roof + 0.3} Z`, fill: ink });
  if (kind === 3) out.push({ d: circle(x + b.wide / 2, top + roof + 0.5, b.wide * 0.36), fill: ink });
  if (kind === 4) out.push({ d: `${box(x, top + roof * 0.5, b.wide * 0.3, roof * 0.6)} ${box(x + b.wide * 0.7, top + roof * 0.5, b.wide * 0.3, roof * 0.6)}`, fill: ink });
  let d = "";
  for (let i = 0; i < marks; i++) {
    const column = i % b.across;
    const row = Math.floor(i / b.across);
    d += `${box(x + between + column * (pane + between), ground - b.tall + between + row * (pane * 1.3 + between), pane, pane * 1.3)} `;
  }
  out.push({ d, fill: LAMP });
  return b;
}

export function skyline(o: Outline, width: number, height: number, side: number): Art {
  const shapes: Shape[] = [];
  const letters: Letter[] = [];
  const ground = height - 26;
  const count = o.questions.length;
  let pane = 24;
  let between = 8;
  let room = 0;
  for (let step = 0; step < 22; step++) {
    let wide = 0;
    let tall = 0;
    for (const q of o.questions) {
      const b = plan(q.marks, pane, between);
      wide += b.wide;
      tall = Math.max(tall, b.tall + pane * 2.6);
    }
    room = width - side * 2 - wide;
    if (room >= (count - 1) * pane * 0.8 && tall < ground * 0.88) break;
    pane *= 0.92;
    between *= 0.92;
  }
  shapes.push({ d: circle(width * 0.76, ground - height * 0.3, height * 0.27), fill: "#FFE3A3" });
  for (let i = 0; i < 5; i++) shapes.push({ d: box(0, ground - height * 0.24 + i * height * 0.052, width, 1.2 + i * 0.9), fill: SUNSET });
  let x = side + (count === 1 ? room / 2 : 0);
  const step = count > 1 ? Math.min(room / (count - 1), 90) : 0;
  for (let i = 0; i < count; i++) {
    const b = building(shapes, i + 1, o.questions[i].marks, x, ground, pane, between);
    letters.push({ x: x + b.wide / 2, y: height - 7.5, text: `${i + 1}`, size: 13, fill: "#FFFFFF", heavy: true });
    x += b.wide + step;
  }
  shapes.push({ d: box(0, ground, width, 26.2), fill: NIGHT });
  return { width, height, shapes, letters };
}

export function tower(number: number, marks: number): Art {
  let pane = 6.4;
  let between = 2.6;
  let b = plan(marks, pane, between);
  while (b.tall > 54) {
    pane *= 0.88;
    between *= 0.88;
    b = plan(marks, pane, between);
  }
  const height = b.tall + pane * 2.4;
  const shapes: Shape[] = [];
  building(shapes, number, marks, 0, height, pane, between);
  return { width: b.wide, height, shapes };
}
