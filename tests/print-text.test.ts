import { createElement } from "react";
import { describe, expect, it } from "vitest";
import { Document, Font, Page, View, renderToBuffer } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { splitOptions } from "@/lib/papers/wording";

type Node = { type: string; lines?: { string: string }[]; children?: Node[] };

const lines = (node: Node): string[] => [...(node.lines ?? []).map((line) => line.string), ...(node.children ?? []).flatMap(lines)];

async function printed(text: string, width: number) {
  const pieces = text.split(/([\u207b\u00b3\u00b9]+)/).map((piece, i) => createElement(Text, { key: i, style: { fontFamily: i % 2 ? "Times-Roman" : "Helvetica" } }, piece));
  Font.registerHyphenationCallback((word) => [word]);
  let found: string[] = [];
  await renderToBuffer(
    createElement(
      Document,
      { onRender: (done) => { found = lines((done as unknown as { _INTERNAL__LAYOUT__DATA_: Node })._INTERNAL__LAYOUT__DATA_); } },
      createElement(Page, null, createElement(View, { style: { width } }, createElement(Text, { style: { fontSize: 10 } }, ...pieces))),
    ),
  );
  return found.map((line) => line.trim());
}

describe("printed text", () => {
  it("never splits a unit or a number across two lines", async () => {
    const text = "Initial rate (mol dm\u207b\u00b3 s\u207b\u00b9) at 0.250 mol dm\u207b\u00b3";
    const words = new Set(text.split(" "));
    for (let width = 45; width <= 130; width += 5) {
      const found = await printed(text, width);
      expect(found.flatMap((line) => line.split(/\s+/)).filter((word) => word && !words.has(word)), `${width} points wide`).toEqual([]);
    }
  });
});

describe("multiple choice options", () => {
  const options = "\nA ethanol\nB glycerol\nC methane\nD water";

  it("are found when the question itself begins with A", () => {
    const found = splitOptions(`A vegetable oil reacts with methanol. What else forms?${options}`);
    expect(found.ask).toBe("A vegetable oil reacts with methanol. What else forms?");
    expect(found.options.map((option) => option.letter).join("")).toBe("ABCD");
  });

  it("are found under an ordinary question", () => {
    expect(splitOptions(`What else forms?${options}`).options).toHaveLength(4);
    expect(splitOptions("Explain why.\nA reason is needed.").options).toEqual([]);
  });
});
