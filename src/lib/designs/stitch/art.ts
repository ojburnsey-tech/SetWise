import type { Art, Shape } from "../art";

export const RED = "#BE2538";
export const BLUE = "#23507F";
export const CLOTH = "#FBF7EC";

const KEYS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-&?!:'";
const FORMS = [
  "0E11111F111111", "1E11111E11111E", "0E11101010110E", "1E11111111111E", "1F10101E10101F", "1F10101E101010", "0E11101713110F", "1111111F111111", "0E04040404040E", "0702020202120C", "11121418141211", "1010101010101F",
  "111B1515111111", "11191513111111", "0E11111111110E", "1E11111E101010", "0E11111115120D", "1E11111E141211", "0F10100E01011E", "1F040404040404", "1111111111110E", "11111111110A04", "11111115151B11", "11110A040A1111", "11110A04040404", "1F01020408101F",
  "0E11131519110E", "040C040404040E", "0E11010204081F", "1F02040201110E", "02060A121F0202", "1F101E0101110E", "0608101E11110E", "1F010204080808", "0E11110E11110E", "0E11110F01020C",
  "0000001F000000", "0C12140815120D", "0E110102040004", "04040404040004", "00040400040400", "04040800000000",
];
const HEX = "0123456789ABCDEF";

function bits(character: string) {
  const found = KEYS.indexOf(character);
  const out: number[] = [];
  for (let i = 0; i < 7; i++) out.push(found < 0 ? 0 : HEX.indexOf(FORMS[found].charAt(i * 2)) * 16 + HEX.indexOf(FORMS[found].charAt(i * 2 + 1)));
  return out;
}

function cross(column: number, row: number, size: number) {
  const [x, y] = [column * size, row * size];
  const inset = size * 0.14;
  const far = size - inset;
  return `M${(x + inset).toFixed(2)} ${(y + inset).toFixed(2)} L${(x + far).toFixed(2)} ${(y + far).toFixed(2)} M${(x + far).toFixed(2)} ${(y + inset).toFixed(2)} L${(x + inset).toFixed(2)} ${(y + far).toFixed(2)} `;
}

function sew(text: string, column: number, row: number, size: number) {
  let d = "";
  for (let i = 0; i < text.length; i++) {
    const rows = bits(text.charAt(i));
    for (let r = 0; r < 7; r++) for (let c = 0; c < 5; c++) if (Math.floor(rows[r] / 2 ** (4 - c)) % 2 === 1) d += cross(column + i * 6 + c, row + r, size);
  }
  return d;
}

function border(columns: number, row: number, size: number, flip: boolean) {
  let red = "";
  let blue = "";
  const start = Math.floor((columns % 8) / 2);
  for (let c = 0; c < columns; c++) {
    const at = (((c - start) % 8) + 8) % 8;
    const wave = at < 4 ? at : 8 - at;
    red += cross(c, row + (flip ? 4 - wave : wave), size);
    if (at === 0) for (const [x, y] of [[0, 3], [-1, 4], [0, 4], [1, 4], [0, 5]]) if (c + x >= 0 && c + x < columns) blue += cross(c + x, row + (flip ? 4 - y : y), size);
  }
  return { red, blue };
}

export function sampler(words: string[], width: number): Art {
  let size = 4.6;
  let lines: string[] = [];
  let columns = 0;
  for (let step = 0; step < 12; step++) {
    columns = Math.floor(width / size);
    const most = Math.floor((columns - 2) / 6);
    lines = [];
    let current = "";
    for (const word of words) {
      const next = current === "" ? word : `${current} ${word}`;
      if (current !== "" && next.length > most) {
        lines.push(current);
        current = word;
      } else current = next;
    }
    if (current !== "") lines.push(current);
    let longest = 0;
    for (const l of lines) longest = Math.max(longest, l.length);
    if (longest <= most && lines.length * size <= 14) break;
    size *= 0.9;
  }
  const rows = lines.length * 10 + 17;
  let words1 = "";
  for (let i = 0; i < lines.length; i++) words1 += sew(lines[i], Math.floor((columns - lines[i].length * 6 + 1) / 2), 10 + i * 10, size);
  const top = border(columns, 0, size, false);
  const bottom = border(columns, rows - 6, size, true);
  const thread = size * 0.27;
  const shapes: Shape[] = [
    { d: top.red + bottom.red, stroke: RED, width: thread },
    { d: top.blue + bottom.blue, stroke: BLUE, width: thread },
    { d: words1, stroke: BLUE, width: thread },
  ];
  return { width, height: rows * size, shapes };
}

export function stitched(number: number, size: number): Art {
  const text = `${number}`;
  return { width: (text.length * 6 - 1) * size, height: 7 * size, shapes: [{ d: sew(text, 0, 0, size), stroke: RED, width: size * 0.3 }] };
}
