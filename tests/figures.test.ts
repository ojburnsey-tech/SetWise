import { strFromU8, unzipSync } from "fflate";
import { afterEach, describe as group, expect, it, vi } from "vitest";
import * as z from "zod/v4";
import { planSchemaFor, questionSchemaFor, visualKinds } from "@/lib/ai/general/visuals";
import { questionPrompt } from "@/lib/ai/prompts";
import { CATALOGUE, definition } from "@/lib/curriculum/catalogue";
import { DESIGNS } from "@/lib/designs";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { describe, figureArt, figuresOf, type Drawing, type Figure, type Figures } from "@/lib/figures";
import { balanced, parse } from "@/lib/figures/equation";
import { figureIssues, printsVisual, unusedLetters } from "@/lib/figures/issues";
import { typeset, typesetPaper } from "@/lib/figures/typeset";
import type { PaperContent } from "@/lib/papers/types";
import { MINIMAL, builtInTemplate } from "@/lib/templates";
import { FIGURES } from "./figure-samples";

vi.mock("server-only", () => ({}));
afterEach(() => vi.unstubAllEnvs());

const KEY: Record<Figure["kind"], keyof Figures> = { graph: "graphs", chart: "charts", drawing: "drawings", circuit: "circuits", equations: "equations", extra: "extras", picture: "pictures" };
const holding = (f: Figure): Partial<Figures> => ({ [KEY[f.kind]]: f.kind === "equations" ? f.of : [f.of] });
const named = (title: string) => FIGURES.find((f) => f.kind !== "equations" && f.of.title === title)!;
const triangle = () => structuredClone(named("Triangle ABC").of) as Drawing;

group("figures", () => {
  it.each(FIGURES.map((f) => [f.kind === "equations" ? "Equations" : f.of.title, f] as const))("draws %s with finite shapes inside its frame", (_, figure) => {
    const art = figureArt(figure);
    expect(art.width).toBeGreaterThan(40);
    expect(art.width).toBeLessThanOrEqual(420);
    expect(JSON.stringify(art)).not.toMatch(/null|NaN|Infinity/);
    for (const l of art.letters ?? []) {
      expect(l.x).toBeGreaterThanOrEqual(0);
      expect(l.x).toBeLessThanOrEqual(art.width);
      expect(l.y).toBeLessThanOrEqual(art.height);
    }
    expect(describe(figure).length).toBeGreaterThan(20);
    expect(figuresOf({ figures: holding(figure) })).toEqual([figure]);
  });

  it("accepts every sample except the overlong list of equations", () => {
    for (const figure of FIGURES.filter((f) => f.kind !== "equations")) expect(figureIssues(holding(figure))).toEqual([]);
    expect(figureIssues({ equations: Array(7).fill("x = 1") })).toContain("Print at most 6 equations");
  });

  it("rejects labels that disagree with the drawing", () => {
    const wrong = triangle();
    wrong.angles[0].label = "80°";
    expect(figureIssues({ drawings: [wrong] }).join()).toContain("labelled 80° but its points make 45°");
    const long = triangle();
    long.lines[2].label = "30 cm";
    expect(figureIssues({ drawings: [long] }).join()).toContain("not drawn in proportion");
    const lost = triangle();
    lost.lines[0].to = "Z";
    expect(figureIssues({ drawings: [lost] }).join()).toContain("define the point Z");
  });

  it("rejects graphs, charts and circuits that cannot be read", () => {
    const axis = { label: "Time (s)", min: 0, max: 10, step: 2 };
    const graph = (y: number, step = 2) => ({ graphs: [{ title: "Speed", x: { ...axis, step }, y: axis, series: [{ name: "", join: "line" as const, points: [{ x: 0, y: 0 }, { x: 4, y }] }] }] });
    expect(figureIssues(graph(8))).toEqual([]);
    expect(figureIssues(graph(12)).join()).toContain("inside the axes");
    expect(figureIssues(graph(8, 3)).join()).toContain("whole steps");
    expect(figureIssues({ charts: [{ title: "Sales", xLabel: "", y: { ...axis, min: 2 }, groups: ["A"], series: [{ name: "", values: [4] }] }] }).join()).toContain("start the y axis");
    expect(figureIssues({ circuits: [{ title: "Loop", supply: "cell", supplyLabel: "", components: [{ kind: "lamp", label: "", branch: 1, voltmeter: "" }] }] }).join()).toContain("two parallel branches");
    expect(figureIssues({ equations: ["y = (x + 1/2", "\\frac{1}{2}"] })).toHaveLength(2);
  });

  it("matches the words in a question to what is printed", () => {
    const circuit = [{ circuits: [named("Parallel circuit").of as Figures["circuits"][number]] }];
    expect(printsVisual("The circuit diagram shows", circuit)).toBe(true);
    expect(printsVisual("The photograph shows", circuit)).toBe(false);
    expect(printsVisual("The graph shows", circuit)).toBe(false);
    expect(printsVisual("The graph shows", [undefined])).toBe(false);
  });

  it("shows crosses on measured results and asks for unused letters", () => {
    const graph = structuredClone(named("Two vehicles").of) as Figures["graphs"][number];
    const before = figureArt({ kind: "graph", of: graph }).shapes.length;
    const plotted = { ...graph, series: graph.series.map((s) => ({ ...s, join: "plotted line" as const })) };
    expect(figureArt({ kind: "graph", of: plotted }).shapes.length).toBe(before + 6 + 2);
    const drawing = { drawings: [triangle()] };
    expect(unusedLetters(drawing, "Find angle CBD.")).toEqual(["x"]);
    expect(unusedLetters(drawing, "Find the value of x.")).toEqual([]);
  });

  it("stacks the limits of an integral", () => {
    const limits = { kind: "script", down: { kind: "text", text: "−3" }, up: { kind: "text", text: "0" } };
    expect(parse("∫₋₃⁰")).toMatchObject(limits);
    expect(parse("∫₂^∞")).toMatchObject({ kind: "script", down: { text: "2" }, up: { text: "∞" } });
  });

  it("sets fractions and leaves everything else alone", () => {
    expect(typeset("Find 3/4 of 7/12.")).toBe("Find ¾ of ⁷⁄₁₂.");
    expect(typeset("« Boucherie » : ouvert ? Oui !")).toBe("«\u00a0Boucherie\u00a0»\u00a0: ouvert\u00a0? Oui\u00a0!");
    for (const text of ["on 24/12/2026", "open 24/7", "m/s", "3/4/25", "2/3 marks", "x/2", "0/5", "a 3/2 valve", "a 5/2 way valve", "in 6/8 time", "The jig is in 6/8, with two beats", "a reel is in 4/4 or 2/2, with repeats"]) expect(typeset(text)).toBe(text);
    expect(typeset("(1/2)(−3/2) and (5/2, 3/4)")).toBe("(½)(−³⁄₂) and (⁵⁄₂, ¾)");
    expect(typeset("8x^(1/2) + 16x^(−1) and e^(2 ln x)")).toBe("8x¹⁄² + 16x⁻¹ and e²\u2009ˡⁿ\u2009ˣ");
    expect(typeset("2^(π/4)")).toBe("2^(π/4)");
    expect(typeset("falls 4.5 m s⁻² for 60 cm in 5 stages")).toBe("falls 4.5\u00a0m\u00a0s⁻² for 60\u00a0cm in 5 stages");
    expect(balanced("(x + 1)/(x − 2)")).toBe(true);
    expect(parse("[3, −1; 2, 4]")).toMatchObject({ kind: "matrix", rows: [[{}, {}], [{}, {}]] });
    expect(parse("[1; 2]")).toMatchObject({ kind: "matrix", rows: [[{}], [{}]] });
    expect(parse("[0, 5]")).toMatchObject({ kind: "group" });
    expect(balanced("(x + 1")).toBe(false);
  });
});

group("figures in the writing instructions", () => {
  it("offers each subject only the kinds it can use", () => {
    expect(visualKinds(definition("ccea-gcse-physics"))).toContain("circuits");
    expect(visualKinds(definition("ccea-economics"))).toEqual(["graphs", "charts", "drawings"]);
    for (const id of ["ccea-gcse-history", "ccea-gcse-english-literature", "ccea-gcse-french"]) expect(visualKinds(definition(id))).toEqual([]);
  });

  it("keeps every answer format free of unions beyond the plain ones and closes it when switched off", () => {
    const text = (schema: z.ZodType) => JSON.stringify(z.toJSONSchema(schema));
    const plain = text(questionSchemaFor("ccea-gcse-history"));
    for (const { id } of CATALOGUE) {
      expect(text(questionSchemaFor(id)).match(/anyOf/g)?.length ?? 0).toBe(plain.match(/anyOf/g)?.length ?? 0);
      expect(text(planSchemaFor(id))).not.toContain("equations");
    }
    vi.stubEnv("AI_FIGURES", "off");
    expect(text(questionSchemaFor("ccea-gcse-physics"))).toBe(plain);
    expect(visualKinds(definition("ccea-gcse-physics"))).toEqual([]);
  });

  it("tells the writer how to use them only when they are on", () => {
    const unit = definition("ccea-gcse-physics")!.units[0];
    const req = { board: "CCEA", subject: "ccea-gcse-physics", level: "GCSE", unit: unit.code, topics: [unit.topics[0]], kind: "class-test", minutes: 20, marks: 20, includeModelAnswers: true } as Parameters<typeof questionPrompt>[0];
    const plan = { title: "Test", instructions: [], caseStudies: [], outline: [{ number: 1, caseStudyIndex: -1, topic: req.topics[0], commandWord: "Calculate", parts: [{ label: "(a)", marks: 3, topic: req.topics[0], commandWord: "Calculate", focus: "Speed", evidenceFor: null, evidenceAgainst: null }] }] } as unknown as Parameters<typeof questionPrompt>[1];
    expect(questionPrompt(req, plan, 0)).toContain("<figures>");
    vi.stubEnv("AI_FIGURES", "off");
    expect(questionPrompt(req, plan, 0)).not.toContain("<figures>");
  });
});

const paper: PaperContent = {
  title: "Figures test", unitLabel: "Unit 1", instructions: [], minutes: 30, totalMarks: FIGURES.length,
  caseStudies: [{ title: "Source A", body: ["About 3/4 of visitors came by train."], figures: holding(named("Visitors by year")) }],
  questions: FIGURES.map((figure, i) => ({
    number: i + 1, topic: "Motion", commandWord: "State", stem: "Use the figure.", figures: holding(figure), caseStudyIndex: i ? -1 : 0,
    parts: [{ label: "(a)", text: "State one value.", marks: 1, answerLines: 1 }], markScheme: [{ label: "(a)", marks: 1, guidance: ["A correct value [1]"] }],
  })),
};

group("figures in the exports", () => {
  it.each(["minimal", ...DESIGNS.map((d) => d.id)])("prints every figure in %s", async (id) => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const options = { content: paper, style: builtInTemplate(id) ?? MINIMAL, levelLabel: "GCSE", subjectLabel: "Physics", what: "paper" as const, enlarged: true };
    expect((await renderPdf(options)).slice(0, 4).toString()).toBe("%PDF");
    expect(warn.mock.calls.flat().join()).not.toContain("can't wrap");
    const xml = strFromU8(unzipSync(await renderDocx(options))["word/document.xml"]);
    expect(xml.match(/descr="(?:Graph|Blank graph|Bar chart|Diagram|Circuit|P = )/g)?.length ?? 0).toBe(FIGURES.length + 1);
    warn.mockRestore();
  }, 60000);

  it("sets fractions on paper without changing the saved words", () => {
    expect(typesetPaper(paper).caseStudies[0].body[0]).toContain("¾");
    expect(paper.caseStudies[0].body[0]).toContain("3/4");
  });
});
