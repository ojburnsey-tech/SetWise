import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { SAMPLES } from "@/lib/ai/samples";
import { assemble } from "@/lib/ai/assembly";
import { getSubject } from "@/lib/curriculum";
import { DESIGNS } from "@/lib/designs";
import { layOut } from "@/lib/export/pdf";
import { builtInTemplate } from "@/lib/templates";

vi.mock("server-only", () => ({}));

const printed = (sample: (typeof SAMPLES)[number], id: string) => {
  const subject = getSubject(sample.subject)!;
  const level = subject.units.find((unit) => unit.code === sample.unit)!.level;
  const topics = [...new Set(sample.plan.outline.flatMap((q) => q.parts.map((p) => p.topic!)))];
  const content = assemble({ board: "CCEA", subject: sample.subject, level, unit: sample.unit, topics, kind: sample.kind, marks: sample.marks, minutes: sample.minutes, includeModelAnswers: true }, sample.plan, sample.questions);
  return { content, style: builtInTemplate(id)!, levelLabel: level, subjectLabel: subject.name };
};

const squashed: string[] = [];

beforeEach(() => {
  squashed.length = 0;
  for (const name of ["log", "warn", "error"] as const) vi.spyOn(console, name).mockImplementation((...said) => { squashed.push(said.join(" ")); });
});
afterEach(() => { vi.restoreAllMocks(); });

it.each(DESIGNS.map((design) => design.id))("squashes nothing in %s", async (id) => {
  for (const [subject, unit] of [["ccea-economics", "A2 1"], ["ccea-gcse-mathematics", "M4"]]) {
    const sample = SAMPLES.find((s) => s.subject === subject && s.unit.startsWith(unit))!;
    const { sheets } = await layOut({ ...printed(sample, id), what: "both" });
    expect(sheets.length).toBeGreaterThan(5);
  }
  expect(squashed).toEqual([]);
}, 60000);
