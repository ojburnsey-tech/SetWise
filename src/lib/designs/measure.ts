import { readFileSync } from "node:fs";
import * as fontkit from "fontkit";
import { designFontPath } from "./fonts";

type Measured = { unitsPerEm: number; layout: (text: string) => { advanceWidth: number } };

const open = new Map<string, Measured>();

function font(file: string) {
  let found = open.get(file);
  if (!found) {
    found = fontkit.create(readFileSync(designFontPath(file))) as unknown as Measured;
    open.set(file, found);
  }
  return found;
}

export function breakLines(text: string, file: string, size: number, width: number, indent = 0) {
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
