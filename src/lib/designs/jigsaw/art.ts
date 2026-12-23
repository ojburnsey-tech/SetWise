import { curve, type Art, type Letter, type Outline, type Shape } from "../art";

export const PIECES = ["#2A7DE1", "#FFC83D", "#F4604F", "#2FA876", "#8C5BD6", "#FF8FB1"];
export const INK = "#1D2A44";

export const pieceInk = (number: number) => ((number - 1) % PIECES.length === 1 || (number - 1) % PIECES.length === 5 ? INK : "#FFFFFF");

function edge(x1: number, y1: number, x2: number, y2: number, way: number, knob: number) {
  if (way === 0) return ` L${x2.toFixed(2)} ${y2.toFixed(2)}`;
  const length = Math.sqrt((x2 - x1) ** 2 + (y2 - y1) ** 2);
  const [ax, ay] = [(x2 - x1) / length, (y2 - y1) / length];
  const [ox, oy] = [ay * way * knob, -ax * way * knob];
  const at = (along: number, out: number) => [x1 + (x2 - x1) * 0.5 + ax * along * knob + ox * out, y1 + (y2 - y1) * 0.5 + ay * along * knob + oy * out];
  const steps = [
    [-0.55, 0, -0.32, 0.05, -0.36, 0.28],
    [-0.42, 0.45, -0.62, 0.5, -0.62, 0.78],
    [-0.62, 1.12, -0.34, 1.32, 0, 1.32],
    [0.34, 1.32, 0.62, 1.12, 0.62, 0.78],
    [0.62, 0.5, 0.42, 0.45, 0.36, 0.28],
    [0.32, 0.05, 0.55, 0, 0.9, 0],
  ];
  const [sx, sy] = at(-0.9, 0);
  let d = ` L${sx.toFixed(2)} ${sy.toFixed(2)}`;
  for (const s of steps) {
    const [a, b] = at(s[0], s[1]);
    const [c, e] = at(s[2], s[3]);
    const [f, g] = at(s[4], s[5]);
    d += curve(a, b, c, e, f, g);
  }
  return `${d} L${x2.toFixed(2)} ${y2.toFixed(2)}`;
}

function piece(x: number, y: number, w: number, h: number, ways: number[], knob: number) {
  return `M${x.toFixed(2)} ${y.toFixed(2)}${edge(x, y, x + w, y, ways[0], knob)}${edge(x + w, y, x + w, y + h, ways[1], knob)}${edge(x + w, y + h, x, y + h, ways[2], knob)}${edge(x, y + h, x, y, ways[3], knob)} Z`;
}

const side = (n: number) => (n % 2 === 0 ? 1 : -1);

export function puzzle(o: Outline, width: number, height: number): Art {
  const count = o.questions.length;
  const rows = count <= 3 ? 1 : count <= 10 ? 2 : 3;
  const shapes: Shape[] = [];
  const letters: Letter[] = [];
  const h = height / rows;
  let made = 0;
  for (let r = 0; r < rows; r++) {
    const inRow = Math.floor(count / rows) + (r < count % rows ? 1 : 0);
    let total = 0;
    for (let i = 0; i < inRow; i++) total += Math.sqrt(o.questions[made + i].marks + 4);
    let x = 0;
    for (let i = 0; i < inRow; i++) {
      const w = (width * Math.sqrt(o.questions[made + i].marks + 4)) / total;
      const knob = Math.min(w, h, 90) * 0.2;
      const colour = PIECES[(made + i) % PIECES.length];
      const ways = [0, i === inRow - 1 ? 0 : side(i + r), 0, i === 0 ? 0 : -side(i - 1 + r)];
      shapes.push({ d: piece(x, r * h, w, h, ways, knob), fill: colour, stroke: "#FFFFFF", width: 3 });
      const size = Math.min(44, h * 0.42);
      letters.push({ x: x + w / 2, y: r * h + h / 2 + size * 0.35, text: `${made + i + 1}`, size, fill: pieceInk(made + i + 1), heavy: true });
      x += w;
    }
    made += inRow;
  }
  let sofar = 0;
  for (let r = 0; r < rows - 1; r++) {
    const inRow = Math.floor(count / rows) + (r < count % rows ? 1 : 0);
    let total = 0;
    for (let i = 0; i < inRow; i++) total += Math.sqrt(o.questions[sofar + i].marks + 4);
    let x = 0;
    for (let i = 0; i < inRow; i++) {
      const w = (width * Math.sqrt(o.questions[sofar + i].marks + 4)) / total;
      const knob = Math.min(w, h, 90) * 0.2;
      const y = (r + 1) * h;
      const start = x + w * 0.5 - knob * 0.9;
      const tab = edge(start + knob * 1.8, y, start, y, 1, knob);
      shapes.push({ d: `M${(start + knob * 1.8).toFixed(2)} ${(y - 2).toFixed(2)}${tab} L${start.toFixed(2)} ${(y - 2).toFixed(2)} Z`, fill: PIECES[(sofar + i) % PIECES.length] });
      shapes.push({ d: `M${(start + knob * 1.8).toFixed(2)} ${y.toFixed(2)}${tab}`, stroke: "#FFFFFF", width: 3 });
      x += w;
    }
    sofar += inRow;
  }
  return { width, height, shapes, letters };
}

export function onePiece(number: number, size: number): Art {
  const knob = size * 0.17;
  const pad = knob * 1.4;
  const n = number - 1;
  const ways = [side(n), side(n + 1), side(n), side(Math.floor(n / 2))];
  const whole = size + pad * 2;
  return {
    width: whole,
    height: whole,
    shapes: [{ d: piece(pad, pad, size, size, ways, knob), fill: PIECES[n % PIECES.length] }],
    letters: [{ x: whole / 2, y: whole / 2 + size * 0.2, text: `${number}`, size: size * 0.58, fill: pieceInk(number), heavy: true }],
  };
}
