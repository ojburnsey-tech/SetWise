import { expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { markingPack, sheetsFor } from "@/lib/studio/marking";
import { markingWord, markingPdf } from "@/lib/export/marking";
import { SAMPLE_PAPER } from "@/lib/sample-paper";

vi.mock("server-only", () => ({}));

function longPaper(length: number) {
  const q = SAMPLE_PAPER.questions[0];
  return {
    ...SAMPLE_PAPER,
    title: "Rivers and coasts ".repeat(7),
    unitLabel: "Fieldwork and change ".repeat(9),
    questions: Array.from({ length }, (_, i) => ({
      ...q, number: i + 1, parts: [{ ...q.parts[0], label: "", marks: 1 }],
    })),
    totalMarks: length,
  };
}

it("keeps just the paper details, question references and marks on the blank sheets", () => {
  const data = structuredClone(SAMPLE_PAPER);
  data.questions[0].modelAnswer = "Private answer";
  data.questions[0].parts[0].originalText = "Private draft";
  data.questions[0].markScheme[0].guidance.push("Private guidance");
  const before = structuredClone(data);
  const pack = markingPack(data);
  expect(pack).toEqual({
    title: data.title, unit: data.unitLabel, total: 40,
    columns: [
      { label: "Q1(a)", marks: 4 }, { label: "Q1(b)", marks: 8 },
      { label: "Q1(c)", marks: 10 }, { label: "Q1(d)", marks: 18 },
    ],
  });
  expect(data).toEqual(before);
  expect(JSON.stringify(sheetsFor(pack, "both"))).not.toMatch(/Private|Ballyrowan|calculation/i);
});

it("splits long papers without losing parts or repeating the paper total", () => {
  const pack = markingPack(longPaper(26));
  const marks = sheetsFor(pack, "marks");
  const feedback = sheetsFor(pack, "feedback");
  expect(marks).toHaveLength(5);
  expect(feedback).toHaveLength(2);
  for (const pages of [marks, feedback]) {
    const tables = pages.flatMap(page => page.tables);
    expect(tables.flatMap(t => t.columns)).toEqual(pack.columns);
    expect(tables.every(t => t.columns.length <= 6)).toBe(true);
    expect(tables.map(t => t.total)).toEqual([null,null,null,null,26]);
  }
  expect(sheetsFor(pack, "both")).toEqual([...marks, ...feedback]);
  expect(marks[4].tables[0].columns[1].label).toBe("Q26");
});

it("rejects ambiguous references, empty papers and inconsistent marks", () => {
  const pack = longPaper(2);
  expect(() => markingPack(longPaper(0))).toThrow();
  expect(() => markingPack({ ...pack, totalMarks: 3 })).toThrow();
  pack.questions[0].number = 2;
  expect(() => markingPack(pack)).toThrow();
  pack.questions[0].number = 1;
  pack.questions[0].parts[0].marks = -1;
  expect(() => markingPack({ ...pack, totalMarks: 0 })).toThrow();
  const parts = structuredClone(SAMPLE_PAPER);
  parts.questions[0].parts[2].label = "(a)";
  expect(() => markingPack(parts)).toThrow();
});

it.each(["marks", "feedback", "both"] as const)("prints %s with no answers, tracked changes or online entry fields", async part => {
  const pack = markingPack(SAMPLE_PAPER);
  const xml = strFromU8(unzipSync(await markingWord(pack,part))["word/document.xml"]);
  expect(xml).toContain("Q1(d)");
  expect(xml).toContain("/40");
  expect(xml.includes("Mark sheet")).toBe(part !== "feedback");
  expect(xml.includes("Try again")).toBe(part !== "marks");
  expect(xml).not.toMatch(/Ballyrowan|turnover|<w:ins\b|<w:fldChar\b|<w:sdt\b/i);
  const pdf = await markingPdf(pack,part);
  expect(pdf.subarray(0,4).toString()).toBe("%PDF");
  expect(pdf.toString("latin1").match(/\/Type \/Page\b/g)).toHaveLength(part === "both" ? 2 : 1);
}, 30000);

it("distinguishes a parallel version with the same title and total", () => {
  const b = markingPack(SAMPLE_PAPER, "B");
  expect(b.title).toBe("Version B · " + SAMPLE_PAPER.title);
  expect(b.total).toBe(markingPack(SAMPLE_PAPER).total);
});

it("keeps a long unbroken title inside the print margins without changing the paper", async () => {
  const title = "W".repeat(120);
  const pack = markingPack({ ...SAMPLE_PAPER, title }, "B");
  const xml = strFromU8(unzipSync(await markingWord(pack, "marks"))["word/document.xml"]);
  expect(xml).toContain("Version B");
  expect(xml).not.toMatch(/W{40}/);
  expect(pack.title).toContain(title);
});
