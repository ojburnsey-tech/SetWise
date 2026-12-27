import { describe, expect, it } from "vitest";
import { niceStep, tidyAxis } from "@/lib/figures/axes";
import { handlesOf, pointAt } from "@/lib/figures/handles";
import { sheetOf, type Figure } from "@/lib/figures";
import { canDraw, figureFaults } from "@/lib/figures/issues";
import { itemAt, itemRefs, nextRef, putItem, STARTERS, type Item } from "@/lib/figures/items";
import { figuresSchema, tablesSchema } from "@/lib/figures/schema";
import type { Graph } from "@/lib/figures/types";
import type { QuestionDraft } from "@/lib/studio/editing";
import { answersToCheck, changesIn, withLine, work } from "@/lib/studio/keep-up";

const graph = (top = 12): Graph => ({
  title: "Velocity of a tram",
  x: { label: "Time (s)", min: 0, max: 60, step: 10 },
  y: { label: "Velocity (m/s)", min: 0, max: 14, step: 2 },
  series: [{ name: "", join: "line", points: [{ x: 0, y: 0 }, { x: 10, y: top }, { x: 40, y: top }, { x: 60, y: 0 }] }],
});

const draft = (top: number, guidance: string[], modelAnswer = ""): QuestionDraft => ({
  stem: "The graph shows a tram.",
  tables: [],
  figures: { graphs: [graph(top)] },
  parts: [{ label: "(a)", text: "Find the displacement in the 60 s.", marks: 3, lines: 3, guidance, levels: [] }],
  modelAnswer,
} as unknown as QuestionDraft);

const checks = (guidance: string[], model = "", top = 10) => {
  const [was, now] = [draft(12, guidance, model), draft(top, guidance, model)];
  return answersToCheck(changesIn(was, now), now, was);
};

describe("keeping answers in step with a changed graph", () => {
  it("works a sum out again, through every step", () => {
    const [check] = checks([], "Area = (½ × 10 × 12) + (30 × 12) + (½ × 20 × 12) = 60 + 360 + 120 = 540 m");
    expect(check.next).toBe("Area = (½ × 10 × 10) + (30 × 10) + (½ × 20 × 10) = 50 + 300 + 100 = 450 m");
  });

  it("carries a worked answer to the lines that quote it", () => {
    expect(checks(["Acceleration = 12 ÷ 10 = 1.2 [1]", "Accept 1.2 m/s² [1]"]).map((c) => c.next)).toEqual(["Acceleration = 10 ÷ 10 = 1.0 [1]", "Accept 1.0 m/s² [1]"]);
  });

  it("leaves a number alone when it could mean two things", () => {
    const found = checks(["Area = ½ × 10 × 12 = 60 m", "Add 60 to the rest"]);
    expect(found.map((c) => c.next)).toEqual(["Area = ½ × 10 × 10 = 50 m", undefined]);
    expect(found.some((c) => c.where.startsWith("Question"))).toBe(false);
  });

  it.each([
    ["an unexplained number", "Do not credit 720 m, from 12 × 60"],
    ["a sum that was already wrong", "12 ÷ 10 = 1.3"],
    ["a comparison that could flip", "12 m/s is higher than 9 m/s"],
    ["a trend in words", "The velocity is constant after ten seconds"],
    ["a power", "12² is used"],
  ])("only flags %s", (_, line) => {
    expect(checks([line])).toMatchObject([{ text: line }]);
    expect(checks([line])[0].next).toBeUndefined();
  });

  it("puts a used suggestion back when the graph goes back", () => {
    const line = "Speed = 12 ÷ 10 = 1.2";
    const [was, now] = [draft(12, [line]), draft(10, [line])];
    const [check] = answersToCheck(changesIn(was, now), now, was);
    const undone = withLine(draft(12, [line]), check.id, check.next!);
    expect(answersToCheck(changesIn(was, undone), undone, was, { offered: new Set([check.next!]) })[0].next).toBe(line);
  });

  it("says nothing when only the look changes", () => {
    const [was, now] = [draft(12, ["12 ÷ 10 = 1.2"]), draft(12, ["12 ÷ 10 = 1.2"])];
    now.figures!.graphs![0].y.max = 20;
    expect(answersToCheck(changesIn(was, now), now, was)).toEqual([]);
  });

  it("does sums", () => {
    expect([work("½ × (60 + 30) × 12"), work("1,200 ÷ 4"), work("5 +"), work("2x")]).toEqual([540, 300, undefined, undefined]);
  });
});

describe("editing a picture", () => {
  it("drags a point to the nearest small square and can add one", () => {
    const figure: Figure = { kind: "graph", of: graph() };
    const { view } = sheetOf(figure);
    const handle = handlesOf(figure, view).find((h) => h.id === "point-0-1")!;
    const to = handlesOf({ kind: "graph", of: graph(10) }, view).find((h) => h.id === "point-0-1")!;
    const moved = handle.move!({ x: to.x + 1, y: to.y - 1 });
    expect((moved.of as Graph).series[0].points[1]).toEqual({ x: 10, y: 10 });
    expect(pointAt(graph(), { x: (handle.x + to.x) / 2 + 60, y: to.y }, 0)!.series[0].points).toHaveLength(5);
  });

  it("explains what stops a picture, and never draws one it cannot", () => {
    const bad = graph();
    bad.y.max = 0;
    expect(canDraw({ kind: "graph", of: bad })).toBe(false);
    expect(figureFaults({ kind: "graph", of: bad }).stop.length).toBeGreaterThan(0);
    expect(canDraw({ kind: "graph", of: graph() })).toBe(true);
  });

  it("offers starters that are ready to use", () => {
    for (const { label, make } of STARTERS.filter(({ id }) => id !== "picture")) {
      const item: Item = make();
      if (item.kind === "table") expect(tablesSchema.safeParse([item.of]).success, label).toBe(true);
      else {
        expect(figureFaults(item).stop, label).toEqual([]);
        expect(canDraw(item), label).toBe(true);
        expect(figuresSchema.safeParse(putItem({ tables: [], figures: {} }, nextRef({ tables: [], figures: {} }, item.kind), item).figures).success, label).toBe(true);
      }
    }
  });

  it("adds, swaps and removes without touching the rest", () => {
    const empty = { tables: [], figures: {} };
    const one = putItem(empty, nextRef(empty, "graph"), { kind: "graph", of: graph() });
    const two = putItem(one, nextRef(one, "graph"), { kind: "graph", of: graph(8) });
    expect(itemRefs(two)).toHaveLength(2);
    const left = putItem(two, { kind: "graph", index: 0 }, null);
    expect(itemAt(left, { kind: "graph", index: 0 })!.of).toEqual(graph(8));
    expect(itemRefs(putItem(left, { kind: "graph", index: 0 }, null))).toEqual([]);
  });

  it("keeps a scale tidy when a value goes past its end", () => {
    const axis = { label: "", min: 0, max: 14, step: 2 };
    expect(tidyAxis(axis, [23])).toMatchObject({ min: 0, max: 24, step: 2 });
    expect(tidyAxis(axis, [950])).toMatchObject({ min: 0, max: 1000, step: 100 });
    expect(niceStep(95)).toBe(10);
  });
});
