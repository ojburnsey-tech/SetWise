import { inflateRawSync, inflateSync } from "node:zlib";
import { describe, expect, it, vi } from "vitest";
import { DESIGN_SAMPLES } from "@/lib/designs/samples";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { splitCredit } from "@/lib/papers/credit";
import { askedText, spaceArt, spaceHeight, spaceInWords, takeSpace, type AnswerSpace } from "@/lib/papers/space";
import { countUses, swapWords } from "@/lib/papers/swap";
import type { PaperContent } from "@/lib/papers/types";
import { BOLD, UNDERLINE, joinRuns, plainWords, styledLines, tidyWords } from "@/lib/papers/wording";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { readAverage, resultRows, topicResults } from "@/lib/studio/class-results";
import { MINIMAL, builtInTemplate } from "@/lib/templates";

vi.mock("server-only", () => ({}));

const bold = (text: string) => BOLD[0] + text + BOLD[1];
const under = (text: string) => UNDERLINE[0] + text + UNDERLINE[1];

describe("styled wording", () => {
  it("reads and writes bold and underline without changing the words", () => {
    const text = `Look at ${bold("the café")} and ${under("two " + bold("reasons"))}.\nThen write.`;
    expect(plainWords(text)).toBe("Look at the café and two reasons.\nThen write.");
    expect(plainWords(joinRuns(styledLines(text)))).toBe(plainWords(text));
    expect(styledLines(text)[0].filter((run) => run.bold).map((run) => run.text)).toEqual(["the café", "reasons"]);
    expect(tidyWords(tidyWords(text))).toBe(tidyWords(text));
  });

  it("settles after one tidy, whatever order the marks come in", () => {
    const pieces = [...BOLD, ...UNDERLINE, "a", " ", "\n", "A b", "\nA one\nB two\nC three"];
    let seed = 7;
    const next = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
    for (let i = 0; i < 3000; i++) {
      const text = Array.from({ length: 1 + Math.floor(next() * 12) }, () => pieces[Math.floor(next() * pieces.length)]).join("");
      const tidy = tidyWords(text);
      expect(tidyWords(tidy)).toBe(tidy);
      expect(plainWords(tidy).replace(/\s/g, "")).toBe(plainWords(text).replace(/\s/g, ""));
    }
  });

  it("ignores marks that are never closed", () => {
    expect(styledLines(BOLD[0] + "Open").flat().some((run) => run.bold)).toBe(false);
    expect(plainWords(tidyWords(BOLD[0] + "Open" + UNDERLINE[1]))).toBe("Open");
  });
});

describe("answer spaces", () => {
  const spaces: AnswerSpace[] = [
    { kind: "box" }, { kind: "squares" }, { kind: "axes", x: "Time / s", y: "Speed (m/s) it's", cross: true }, { kind: "table", columns: ["Input", ""], rows: 3 },
  ];
  it("carries every kind through the text and back", () => {
    for (const space of spaces) {
      const { text, placed } = takeSpace(askedText({ label: "(a)", text: "Draw it.", marks: 2, answerLines: 9, space }));
      expect(text).toBe("Draw it.");
      expect(placed).toEqual({ space, lines: 9 });
      expect(spaceHeight(space, 9)).toBeGreaterThan(60);
      expect(spaceInWords(space)).not.toBe("");
    }
  });
  it("leaves the space out when pupils tick a box", () => {
    expect(askedText({ label: "(a)", text: "Choose.\nA one\nB two\nC three", marks: 1, answerLines: 4, space: { kind: "box" } })).toBe("Choose.\nA one\nB two\nC three");
  });
  it("draws grids inside their own edges", () => {
    for (const lines of [0, 4, 60]) {
      const art = spaceArt({ kind: "axes", x: "x", y: "y", cross: false }, lines);
      expect(art.height).toBeLessThan(480);
      expect(art.letters!.every((letter) => letter.x >= 0 && letter.x <= art.width && letter.y <= art.height)).toBe(true);
    }
  });
});

describe("changing a name", () => {
  const content = structuredClone(SAMPLE_PAPER);
  content.questions[0].parts[0].text = "Ann's shop sells annuals. Ann’s stall (Ann) is shut. ANN";
  it("counts and swaps whole words only", () => {
    const before = countUses(content, "Ann");
    const next = swapWords(content, "Ann", "Bo$&b");
    expect(next.questions[0].parts[0].text).toBe("Bo$&b's shop sells annuals. Bo$&b’s stall (Bo$&b) is shut. ANN");
    expect(before).toBeGreaterThanOrEqual(3);
    expect(countUses(next, "Ann")).toBe(0);
    expect(next.questions[0].topic).toBe(content.questions[0].topic);
  });
  it("treats awkward characters as plain text", () => {
    expect(countUses(content, ".*")).toBe(0);
    expect(countUses(content, "(((")).toBe(0);
    expect(countUses(content, "A")).toBe(0);
  });
});

describe("class averages", () => {
  it("only accepts numbers up to the marks", () => {
    expect(["2", "1,5", " .5 ", "0"].map((text) => readAverage(text, 4))).toEqual([2, 1.5, 0.5, 0]);
    expect(["", "5", "-1", "1e1", "two", "1.2.3"].map((text) => readAverage(text, 4))).toEqual(Array(6).fill(null));
  });
  it("adds up topics by marks, weakest first", () => {
    const rows = [{ key: "a", number: 1, topic: "Force", marks: 2 }, { key: "b", number: 2, topic: "Force", marks: 8 }, { key: "c", number: 3, topic: "Motion", marks: 4 }, { key: "d", number: 4, topic: "Energy", marks: 5 }];
    expect(topicResults(rows, { a: "2", b: "2", c: "3", d: "" })).toEqual([
      { topic: "Force", share: 0.4, numbers: ["1", "2"], verdict: "again" },
      { topic: "Motion", share: 0.75, numbers: ["3"], verdict: "secure" },
    ]);
    expect(resultRows(SAMPLE_PAPER).reduce((sum, row) => sum + row.marks, 0)).toBe(SAMPLE_PAPER.totalMarks);
  });
  it("gives each part's marks to its own topic, and says when a total mixes topics", () => {
    const rows = [{ key: "m", number: 1, topic: "Finance, People", marks: 10, parts: [{ label: "(a)", topic: "Finance", marks: 4 }, { label: "(b)", topic: "People", marks: 6 }] }];
    expect(topicResults(rows, { "m (a)": "4", "m (b)": "1.5" })).toEqual([
      { topic: "People", share: 0.25, numbers: ["1(b)"], verdict: "again" },
      { topic: "Finance", share: 1, numbers: ["1(a)"], verdict: "secure" },
    ]);
    expect(topicResults(rows, { m: "5" })).toEqual([{ topic: "Mixed topics", share: 0.5, numbers: ["1"], verdict: "mixed", topics: ["Finance", "People"] }]);
  });
  it("keeps averages with their question when questions move", () => {
    const before = resultRows(SAMPLE_PAPER);
    const moved = resultRows({ ...SAMPLE_PAPER, questions: SAMPLE_PAPER.questions.map((q) => ({ ...q, id: before.find((row) => row.number === q.number)!.key })).reverse().map((q, i) => ({ ...q, number: i + 1 })) });
    expect(moved.map((row) => row.key)).toEqual(before.map((row) => row.key).reverse());
  });
  it("separates what to accept from what to refuse", () => {
    expect(splitCredit("Do not accept weight [1]")).toEqual({ text: "Do not accept weight", marks: 1, denied: true });
  });
});

function pageCount(pdf: Buffer) {
  const raw = pdf.toString("latin1");
  const packed = [...raw.matchAll(/stream\r?\n([\s\S]*?)\r?\nendstream/g)].map(([, body]) => {
    try {
      return inflateSync(Buffer.from(body, "latin1")).toString("latin1");
    } catch {
      return "";
    }
  }).join("\n");
  return ((raw + packed).match(/\/Type\s*\/Page\b/g) ?? []).length;
}

function wordXml(file: Buffer) {
  for (let at = file.indexOf("PK\x01\x02"); at >= 0; at = file.indexOf("PK\x01\x02", at + 4)) {
    const name = file.toString("utf8", at + 46, at + 46 + file.readUInt16LE(at + 28));
    if (name !== "word/document.xml") continue;
    const local = file.readUInt32LE(at + 42);
    const start = local + 30 + file.readUInt16LE(local + 26) + file.readUInt16LE(local + 28);
    return inflateRawSync(file.subarray(start, start + file.readUInt32LE(at + 20))).toString("utf8");
  }
  return "";
}

describe("printed pages", () => {
  const sample = (): PaperContent => {
    const content = structuredClone(DESIGN_SAMPLES.chambers.content);
    while (content.questions.length < 3) content.questions.push({ ...structuredClone(content.questions[0]), number: content.questions.length + 1 });
    return content;
  };
  it.each(["minimal", "chambers", "copybook", "datum", "raffle", "route"])("starts new pages and prints styled words in %s", async (id) => {
    const style = id === "minimal" ? MINIMAL : builtInTemplate(id)!;
    const base = sample();
    const content = sample();
    content.questions[0].parts[0].text = `Read ${bold("both")} sources.`;
    content.questions[0].parts[0].space = { kind: "table", columns: ["Cost", "Benefit"], rows: 3 };
    content.questions[1].newPage = true;
    content.questions[2].newPage = true;
    const make = (paper: PaperContent) => renderPdf({ content: paper, style, levelLabel: "AS", subjectLabel: "Business", what: "paper" });
    const [plain, broken, tight] = [pageCount(await make(base)), pageCount(await make(content)), pageCount(await make({ ...content, fit: true }))];
    expect(plain).toBeGreaterThan(0);
    expect(broken).toBeGreaterThanOrEqual(3);
    expect(tight).toBeLessThanOrEqual(broken);
    const xml = wordXml(await renderDocx({ content, style, levelLabel: "AS", subjectLabel: "Business", what: "paper" }));
    expect(xml).toContain("Benefit");
    expect(xml).not.toMatch(/[\u2061-\u2064\ue010\ue011]/);
  }, 60000);

  it.each(["minimal", "chambers", "datum", "raffle", "fanfold"])("never cuts off a long run of short lines in %s", async (id) => {
    const style = id === "minimal" ? MINIMAL : builtInTemplate(id)!;
    const content = sample();
    const long = "short\n".repeat(150);
    for (const q of content.questions) {
      Object.assign(q, { stem: long, modelAnswer: long });
      q.parts[0].text = long;
      q.markScheme[0] = { ...q.markScheme[0], guidance: [long], levels: [{ level: "Level 1", marks: "1", descriptor: long }] };
    }
    const heard: string[] = [];
    const spies = (["log", "warn", "error"] as const).map((name) => vi.spyOn(console, name).mockImplementation((...words) => { heard.push(words.join(" ")); }));
    for (const what of ["paper", "markscheme"] as const) await renderPdf({ content, style, levelLabel: "AS", subjectLabel: "Business", what });
    for (const spy of spies) spy.mockRestore();
    expect(heard).toEqual([]);
  }, 60000);
});
