import { box, type Art, type Letter, type Shape } from "../art";

export const BOARD = "#17181B";
export const LEAF = "#2E3036";
export const AMBER = "#FFC72C";

function flap(shapes: Shape[], x: number, y: number, w: number, h: number) {
  shapes.push({ d: box(x, y, w, h * 0.49), fill: "#34373E" });
  shapes.push({ d: box(x, y + h * 0.51, w, h * 0.49), fill: LEAF });
}

function hinge(shapes: Shape[], x: number, y: number, w: number, h: number) {
  shapes.push({ d: box(x, y + h * 0.49, w, Math.max(0.6, h * 0.02)), fill: BOARD });
}

export function flaps(text: string, w: number, h: number, ink: string, cells: number): Art {
  const shapes: Shape[] = [];
  const letters: Letter[] = [];
  const step = w + Math.max(1, w * 0.09);
  for (let i = 0; i < cells; i++) {
    flap(shapes, i * step, 0, w, h);
    const letter = text.charAt(i);
    if (letter !== "" && letter !== " ") letters.push({ x: i * step + w / 2, y: h * 0.79, text: letter, size: h * 0.8, fill: ink, heavy: true });
  }
  return { width: cells * step - (step - w), height: h, shapes, letters };
}

export function sign(words: string[], width: number): Art {
  let across = 16;
  let lines: string[] = [];
  for (let step = 0; step < 30; step++) {
    lines = [];
    let current = "";
    let longest = 0;
    for (const word of words) {
      const next = current === "" ? word : `${current} ${word}`;
      longest = Math.max(longest, word.length);
      if (current !== "" && next.length > across) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current !== "") lines.push(current);
    if (longest <= across && lines.length <= Math.max(2, across / 9)) break;
    across += 1;
  }
  const w = width / (across + (across - 1) * 0.09);
  const h = w * 1.42;
  const shapes: Shape[] = [];
  const letters: Letter[] = [];
  for (let r = 0; r < lines.length; r++) {
    const row = flaps(lines[r], w, h, "#FFFFFF", across);
    const down = r * h * 1.09;
    for (let i = 0; i < across; i++) flap(shapes, i * w * 1.09, down, w, h);
    for (const l of row.letters ?? []) letters.push({ x: l.x, y: l.y + down, text: l.text, size: l.size, fill: l.fill, heavy: true });
  }
  return { width, height: lines.length * h * 1.09 - h * 0.09, shapes, letters };
}

export function creases(art: Art, rows: number): Art {
  const shapes: Shape[] = [];
  const h = art.height / (rows + (rows - 1) * 0.09);
  for (let r = 0; r < rows; r++) hinge(shapes, 0, r * h * 1.09, art.width, h);
  return { width: art.width, height: art.height, shapes };
}
