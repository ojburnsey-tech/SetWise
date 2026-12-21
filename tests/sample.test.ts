import { describe, expect, it } from "vitest";
import { paperTotal, partTotal } from "../src/lib/papers/types";
import { SAMPLE_PAPER } from "../src/lib/sample-paper";

describe("home page sample paper", () => {
  it("has marks that add up to the stated total", () => {
    expect(paperTotal(SAMPLE_PAPER)).toBe(SAMPLE_PAPER.totalMarks);
  });

  it("has a mark scheme entry for every part, with matching marks", () => {
    for (const q of SAMPLE_PAPER.questions) {
      expect(q.markScheme.map((m) => [m.label, m.marks])).toEqual(q.parts.map((p) => [p.label, p.marks]));
      expect(q.markScheme.reduce((a, m) => a + m.marks, 0)).toBe(partTotal(q));
    }
  });
});
