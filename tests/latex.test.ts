import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { DESIGNS } from "@/lib/designs";
import { escapeLatex, renderLatex } from "@/lib/designs/latex";
import { DESIGN_SAMPLES } from "@/lib/designs/samples";

const count = (text: string, find: RegExp) => (text.match(find) ?? []).length;

it("escapes every character LaTeX treats as a command", () => {
  expect(escapeLatex("50% of £3 & #1_a {x} ^2 ~ \\n $5")).toBe("50\\% of £3 \\& \\#1\\_a \\{x\\} \\textasciicircum{}2 \\textasciitilde{} \\textbackslash{}n \\$5");
});

describe.each(DESIGNS.map((d) => d.id))("%s in LaTeX", (id) => {
  const { content, levelLabel, subjectLabel } = DESIGN_SAMPLES[id];
  const options = { id, content, levelLabel, subjectLabel };
  const parts = content.questions.flatMap((q) => q.parts);

  it("has a style file whose fonts are all in the repository", () => {
    const style = readFileSync(`assets/latex/setandmark-${id}.sty`, "utf8");
    const fonts = [...style.matchAll(/\\SWfontfamily(?:\[[^\]]*\])?\\\w+\{([^}]+)\}\{([^}]+)\}/g)].flatMap((found) => [found[1], found[2]]);
    expect(fonts.length).toBeGreaterThan(0);
    for (const font of fonts) expect(existsSync(`assets/fonts/designs/${font}.ttf`)).toBe(true);
  });

  it("prints every question, part and mark, and keeps answers out of the pupil copy", () => {
    const paper = renderLatex({ ...options, what: "paper" });
    const scheme = renderLatex({ ...options, what: "markscheme" });
    expect(paper).toContain(`\\documentclass[${id}]{setandmark}`);
    expect(count(paper, /\\begin\{question\}/g)).toBe(content.questions.length);
    expect([...paper.matchAll(/\\begin\{part\}\[[^\n]*?marks=(\d+)/g)].map((found) => Number(found[1]))).toEqual(parts.map((p) => p.marks));
    expect(count(scheme, /\\begin\{answer\}/g)).toBe(parts.length);
    expect(paper).not.toMatch(/\\credit|\\begin\{modelanswer\}/);
    for (const name of ["question", "part", "stem", "source", "datatable", "choices", "listing"]) expect(count(paper, new RegExp(`\\\\begin\\{${name}\\}`, "g"))).toBe(count(paper, new RegExp(`\\\\end\\{${name}\\}`, "g")));
  });
});
