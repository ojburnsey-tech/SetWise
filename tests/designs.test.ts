import { strFromU8, unzipSync } from "fflate";
import { describe, expect, it, vi } from "vitest";
import { getSubject } from "@/lib/curriculum";
import { DESIGNS } from "@/lib/designs";
import { DESIGN_SAMPLES } from "@/lib/designs/samples";
import { layoutBrief } from "@/lib/designs/writer";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { NOT_OFFICIAL, paperTotal, type PaperContent } from "@/lib/papers/types";
import { MINIMAL, builtInTemplate } from "@/lib/templates";

vi.mock("server-only", () => ({}));

function awkward(content: PaperContent): PaperContent {
  const next = structuredClone(content);
  const columns = Array.from({ length: 8 }, (_, i) => `Year ${i}`);
  next.title = "A very long title about the café, its suppliers, its customers and everything else in the unit";
  next.questions[0].stem = "Read the data. ".repeat(20);
  next.questions[0].tables = [{ caption: "Wide table", columns, rows: Array.from({ length: 20 }, (_, r) => columns.map((_, i) => (i ? `£${r * i}` : `Row ${r}`))) }];
  next.questions[0].listings = [{ title: "Long listing", language: "Java", code: Array.from({ length: 60 }, (_, i) => `    total += value[${i}];`).join("\n") }];
  next.questions[0].parts[0].text = "Explain the decision. " + "Compare H₂O with CO₃²⁻ and √3. ".repeat(40);
  next.questions[0].modelAnswer = "Private answer";
  return next;
}

describe.each(DESIGNS.map((d) => d.id))("%s", (id) => {
  const { content, levelLabel, subjectLabel } = DESIGN_SAMPLES[id];
  const style = builtInTemplate(id)!;

  it("has a sample whose marks add up and match its scheme", () => {
    expect(paperTotal(content)).toBe(content.totalMarks);
    for (const q of content.questions) expect(q.markScheme.map((m) => [m.label, m.marks])).toEqual(q.parts.map((p) => [p.label, p.marks]));
  });

  it("has a sample whose topics are all in its unit", () => {
    const { subject, level, unit } = DESIGN_SAMPLES[id].request;
    const found = getSubject(subject)?.units.find((u) => u.code === unit && u.level === level);
    for (const topic of content.questions.flatMap((q) => q.parts.map((p) => p.topic ?? q.topic))) expect(found?.topics).toContain(topic);
  });

  it("prints awkward papers in PDF and Word, and keeps answers out of the pupil copy", async () => {
    const options = { content: awkward(content), style, levelLabel, subjectLabel };
    const xml = async (what: "paper" | "both") => strFromU8(unzipSync(await renderDocx({ ...options, what }))["word/document.xml"]);
    const [paper, both] = [await xml("paper"), await xml("both")];
    for (const term of ["Wide table", "Year 7", "Long listing", "value[59]"]) expect(paper).toContain(term);
    expect(paper).not.toContain("Private answer");
    expect(both).toContain("Private answer");
    for (const what of ["paper", "markscheme"] as const) {
      const files = unzipSync(await renderDocx({ ...options, what }));
      expect(Object.keys(files).some((name) => /footer\d+\.xml$/.test(name) && strFromU8(files[name]).includes(NOT_OFFICIAL))).toBe(true);
    }
    expect((await renderPdf({ ...options, what: "paper", enlarged: true })).subarray(0, 4).toString()).toBe("%PDF");
  }, 60000);

  it("briefs the writer for both stages", () => {
    expect(layoutBrief(id, "plan")).toMatch(/<layout>[\s\S]+title[\s\S]+<\/layout>/);
    expect(layoutBrief(id, "question")).toContain("answerLines");
  });
});

it("leaves Minimal and teachers' own templates without a brief", () => {
  for (const id of [null, undefined, "minimal", "a-teacher-template"]) expect(layoutBrief(id, "plan")).toBe("");
  expect(builtInTemplate(null)).toBe(MINIMAL);
  expect(builtInTemplate("a-teacher-template")).toBeUndefined();
});
