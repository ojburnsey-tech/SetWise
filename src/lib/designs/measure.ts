import { readFileSync } from "node:fs";
import * as fontkit from "fontkit";
import { designFontPath } from "./fonts";

type Measured = { unitsPerEm: number; layout: (text: string) => { advanceWidth: number; glyphs: { path: { transform: (a: number, b: number, c: number, d: number, e: number, f: number) => { toSVG: () => string } } }[]; positions: { xAdvance: number }[] } };

const open = new Map<string, Measured>();

function font(file: string) {
  let found = open.get(file);
  if (!found) {
    found = fontkit.create(readFileSync(designFontPath(file))) as unknown as Measured;
    open.set(file, found);
  }
  return found;
}

export function breakLines(text: string, file: string, size: number, width: number, indent = 0): string[] {
  if (text.includes("\n")) return text.split("\n").flatMap((line, i) => breakLines(line, file, size, width, i ? 0 : indent));
  const f = font(file);
  const measure = (s: string) => (f.layout(s).advanceWidth / f.unitsPerEm) * size;
  const out: string[] = [];
  let line = "";
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word;
    if (line && measure(next) > width - (out.length ? 0 : indent)) {
      out.push(line);
      line = word;
    } else line = next;
  }
  if (line) out.push(line);
  return out;
}

export function outline(text: string, file: string, size: number, x: number, y: number, anchor: "start" | "middle" | "end" = "middle") {
  const f = font(file);
  const { glyphs, positions, advanceWidth } = f.layout(text);
  const scale = size / f.unitsPerEm;
  let at = x - advanceWidth * scale * { start: 0, middle: 0.5, end: 1 }[anchor];
  return glyphs.map((glyph, i) => {
    const d = glyph.path.transform(scale, 0, 0, -scale, at, y).toSVG();
    at += positions[i].xAdvance * scale;
    return d;
  }).join("");
}
