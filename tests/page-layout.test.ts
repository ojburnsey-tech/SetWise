import { createElement } from "react";
import { isSubheading } from "@/lib/papers/subheading";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { SAMPLES } from "@/lib/ai/samples";
import { assemble } from "@/lib/ai/assembly";
import { getSubject } from "@/lib/curriculum";
import { heldLines, passages } from "@/lib/designs/kit";
import { renderDocx } from "@/lib/export/docx";
import { layOut } from "@/lib/export/pdf";
import { trimmed } from "@/lib/export/settle";
import { arrange } from "@/lib/export/arrange";
import { Text } from "@/lib/export/text";
import { answerRoom, askedText, writtenLines } from "@/lib/papers/space";
import { asParagraph, marksBeside, unitCode, withCommas } from "@/lib/papers/unit";
import { MINIMAL } from "@/lib/templates";

vi.mock("server-only", () => ({}));

const printed = (sample: (typeof SAMPLES)[number]) => {
  const subject = getSubject(sample.subject)!;
  const level = subject.units.find((unit) => unit.code === sample.unit)!.level;
  const topics = [...new Set(sample.plan.outline.flatMap((q) => q.parts.map((p) => p.topic!)))];
  const content = assemble({ board: "CCEA", subject: sample.subject, level, unit: sample.unit, topics, kind: sample.kind, marks: sample.marks, minutes: sample.minutes, includeModelAnswers: true }, sample.plan, sample.questions);
  return { content, style: MINIMAL, levelLabel: level, subjectLabel: subject.name };
};

const sampleOf = (subject: string, unit: string) => printed(SAMPLES.find((s) => s.subject === subject && s.unit.startsWith(unit))!);

const words = async (o: ReturnType<typeof printed>, what: "paper" | "markscheme" = "paper") => strFromU8(unzipSync(new Uint8Array(await renderDocx({ ...o, what })))["word/document.xml"]);

const squashed: string[] = [];

beforeEach(() => {
  squashed.length = 0;
  for (const name of ["log", "warn", "error"] as const) vi.spyOn(console, name).mockImplementation((...said) => { squashed.push(said.join(" ")); });
});
afterEach(() => { vi.restoreAllMocks(); });

describe("printed pages", () => {
  it.each(SAMPLES.map((sample) => [`${sample.subject} ${sample.unit}`, sample] as const))("fills its pages: %s", async (_, sample) => {
    for (const what of ["paper", "markscheme"] as const) {
      const { sheets } = await layOut({ ...printed(sample), what });
      for (const sheet of sheets.slice(0, -1)) expect(sheet.filled).toBeGreaterThan(0.3);
      expect(sheets.at(-1)!.filled).toBeGreaterThan(0.05);
      expect(sheets.some((sheet) => sheet.crowded || sheet.stranded)).toBe(false);
    }
    expect(squashed).toEqual([]);
  }, 60000);
});

describe("answer room", () => {
  it("never leaves one answer line on its own", () => {
    for (let n = 0; n < 40; n++) expect(n - heldLines(n, 3)).not.toBe(1);
  });

  it("gives multiple choice no lines unless it asks for a reason", () => {
    const options = "\nA one\nB two\nC three\nD four";
    expect(writtenLines({ text: `Which is correct?${options}`, marks: 1, answerLines: 2 })).toBe(0);
    expect(writtenLines({ text: `Which is correct? Explain your choice.${options}`, marks: 3, answerLines: 4 })).toBe(4);
  });

  it("gives working space to maths sums only", () => {
    expect(answerRoom("GCSE Mathematics", "Calculate the area.")).toBe("working");
    expect(answerRoom("GCSE Mathematics", "Show that x = 4.")).toBe("proof");
    expect(answerRoom("GCSE Mathematics", "Sketch the curve y = x².")).toBe("proof");
    expect(answerRoom("GCSE Mathematics", "Explain why the mean is misleading.")).toBe("lines");
    expect(answerRoom("Business Studies", "Calculate the profit.")).toBe("lines");
  });

  it("trims long answers by a sixth at most and leaves a teacher's own space alone", () => {
    const { content } = sampleOf("ccea-business", "A2 1");
    content.questions[0].parts[0].space = { kind: "box" };
    const before = content.questions.flatMap((q) => q.parts);
    const after = trimmed(content, 0.17).questions.flatMap((q) => q.parts);
    expect(after[0].answerLines).toBe(before[0].answerLines);
    after.forEach((part, i) => expect(before[i].answerLines - part.answerLines).toBeLessThanOrEqual(before[i].answerLines / 6 + 0.1));
  });
});

describe("answer spaces on the page", () => {
  it("gives drawing questions a blank box", () => {
    const { content } = sampleOf("ccea-gcse-technology-and-design", "Unit 2 Option A");
    const parts = content.questions.flatMap((q) => q.parts);
    expect(parts.filter((p) => p.space).map((p) => p.commandWord)).toEqual(["Draw"]);
  });

  it("draws the space and never prints its marker", () => {
    const { content } = sampleOf("ccea-gcse-technology-and-design", "Unit 2 Option A");
    const part = content.questions.flatMap((q) => q.parts).find((p) => p.space)!;
    const tree = JSON.stringify(arrange(createElement(Text, null, askedText(part)), content));
    expect(tree).toContain("Draw a flowchart");
    expect(tree).toContain('"space":{"kind":"box"}');
    expect(tree).not.toMatch(/[\uE010\uE011]|%7B/);
  });
});

describe("Word copy", () => {
  it("carries the name box, page numbers and end line", async () => {
    const xml = await words(sampleOf("ccea-business", "A2 1"));
    for (const term of ["Name", "Class", "Date", "Teacher", "/ 15", "End of questions"]) expect(xml).toContain(term);
  });

  it("gives maths questions an answer line and no model answers", async () => {
    const paper = sampleOf("ccea-gcse-mathematics", "M4");
    const xml = await words(paper);
    expect(xml).toContain("Answer");
    const model = paper.content.questions.find((q) => q.modelAnswer)!.modelAnswer!;
    expect(xml).not.toContain(model.split("\n")[0].slice(0, 40));
  });
});

describe("the front of the paper", () => {
  it.each([
    ["Assessment Unit A2 1: Strategic Decision Making", { word: "", code: "A2 1", rest: "Strategic Decision Making" }],
    ["M4 Higher: Higher Tier with calculator", { word: "", code: "M4", rest: "Higher Tier with calculator" }],
    ["Unit B1 Higher: Cells", { word: "Unit", code: "B1", rest: "Higher: Cells" }],
    ["Mixed topics", { word: "", code: "", rest: "Mixed topics" }],
  ])("splits %s", (label, expected) => {
    expect(unitCode(label)).toEqual(expected);
  });

  it("runs short instructions together and leaves long ones as a list", () => {
    expect(asParagraph(["Answer all questions", "You have 40 minutes."])).toBe("Answer all questions. You have 40 minutes.");
    expect(asParagraph(["One\nTwo"])).toBeNull();
    expect(asParagraph(["A long line. ".repeat(40)])).toBeNull();
  });

  it("says where the marks are printed", () => {
    expect(marksBeside(["The marks for each part are shown in brackets.", "Write units in brackets."])).toEqual(["The marks for each part are shown on the right.", "Write units in brackets."]);
  });

  it("tells the title of an extract from an ordinary sentence", () => {
    expect(isSubheading("Extract 2: What the monitors show, from a report")).toBe(true);
    expect(isSubheading("Resource 4: From the Kilsheean Herald, 14 March")).toBe(true);
    expect(["Background", "One contract, start to finish", "What the owners want"].every(isSubheading)).toBe(true);
    expect(["Extract 2: The price rose in May.", "The firm sells shirts.", "Extract 2 shows a rise in the price of milk since May", "When all the leaves are down,"].some(isSubheading)).toBe(false);
  });

  it("keeps the lines of a verse together and splits prose", () => {
    const long = "A sentence that is long enough to fill more than one printed line of the page.";
    expect(passages("One line,\nand another.\n\nA new verse\nbegins.")).toEqual(["One line,\nand another.", "A new verse\nbegins."]);
    expect(passages(`${long}\n${long}`)).toEqual([long, long]);
  });

  it("adds commas only to whole large numbers", () => {
    expect(["2400000", "£12500.50", "1968", "10 000", "0.12345"].map(withCommas)).toEqual(["2,400,000", "£12,500.50", "1968", "10 000", "0.12345"]);
  });
});
