import { box, scatter, type Art, type Letter, type Shape } from "../art";

type Placed = { row: number; column: number; word: string; number: number };

function layWords(words: string[], across: number) {
  const placed: Placed[] = [];
  let row = 1;
  let column = 1;
  for (let i = 0; i < words.length; i++) {
    const word = words[i].slice(0, across - 2);
    if (column > 1 && column + word.length > across - 1) {
      row += 2;
      column = 1 + (Math.floor(row / 2) % 3);
      if (column + word.length > across - 1) column = 1;
    }
    placed.push({ row, column, word, number: i + 1 });
    column += word.length + 1;
  }
  for (let r = 1; r <= row; r += 2) {
    let first = across;
    let last = 0;
    for (const p of placed) {
      if (p.row === r) {
        first = Math.min(first, p.column);
        last = Math.max(last, p.column + p.word.length);
      }
    }
    const shift = Math.max(1 - first, Math.floor((across - last - first) / 2) + (r % 4 === 1 ? -1 : 1));
    const held = Math.min(shift, across - 1 - last);
    for (const p of placed) if (p.row === r) p.column += held;
  }
  return { placed, rows: row + 2 };
}

export function crossword(words: string[], width: number, tallest: number): Art {
  let across = 15;
  let longest = 0;
  for (const word of words) longest = Math.max(longest, word.length);
  across = Math.max(across, Math.min(24, longest + 2));
  let laid = layWords(words, across);
  while ((laid.rows * width) / across > tallest && across < 34) {
    across += 1;
    laid = layWords(words, across);
  }
  const size = width / across;
  const height = laid.rows * size;
  const filled: boolean[] = [];
  for (let i = 0; i < across * laid.rows; i++) filled.push(false);
  for (const p of laid.placed) for (let i = 0; i < p.word.length; i++) filled[p.row * across + p.column + i] = true;
  const shapes: Shape[] = [{ d: box(0, 0, width, height), fill: "#111111" }];
  const letters: Letter[] = [];
  let open = "";
  for (let row = 0; row < laid.rows; row++) {
    for (let column = 0; column < across; column++) {
      const above = row > 0 && filled[(row - 1) * across + column];
      const below = row < laid.rows - 1 && filled[(row + 1) * across + column];
      const spare = !filled[row * across + column] && (above || below) && (column + row * 3) % 2 === 0 && scatter(column * 7 + row) > 0.25;
      if (filled[row * across + column] || spare) open += `${box(column * size + 0.6, row * size + 0.6, size - 1.2, size - 1.2)} `;
    }
  }
  shapes.push({ d: open, fill: "#FFFFFF" });
  for (const p of laid.placed) {
    letters.push({ x: (p.column + 0.09) * size, y: (p.row + 0.29) * size, text: `${p.number}`, size: size * 0.24, fill: "#111111", anchor: "start" });
    for (let i = 0; i < p.word.length; i++) letters.push({ x: (p.column + i + 0.5) * size, y: (p.row + 0.83) * size, text: p.word.charAt(i), size: size * 0.62, fill: "#111111", heavy: true });
  }
  return { width, height, shapes, letters };
}
