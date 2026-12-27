import { describe as group, expect, it } from "vitest";
import { describe, figureArt, type Figure } from "@/lib/figures";
import { extraFaults, THINGS, type Extra } from "@/lib/figures/extras";
import { extrasSchema, SPECS } from "@/lib/figures/extras/spec";
import { EXTRA_STARTERS } from "@/lib/figures/extras/starters";
import { handlesOf } from "@/lib/figures/handles";
import { canDraw } from "@/lib/figures/issues";
import { STARTER_GROUPS, STARTERS } from "@/lib/figures/items";

const starter = <T extends Extra["type"]>(type: T) => structuredClone(EXTRA_STARTERS.find((s) => s.of.type === type)!.of) as Extract<Extra, { type: T }>;
const figure = (of: Extra): Figure => ({ kind: "extra", of });

group("pictures teachers can add", () => {
  it("has a starter for every type, each in one group", () => {
    expect(new Set(EXTRA_STARTERS.map((s) => s.of.type))).toEqual(new Set(Object.keys(SPECS)));
    expect(STARTER_GROUPS.flatMap((g) => g.starters.map((s) => s.id)).sort()).toEqual(STARTERS.map((s) => s.id).sort());
  });

  it.each(EXTRA_STARTERS.map((s) => [s.label, s.of] as const))("draws, checks and describes %s", (_, of) => {
    expect(extraFaults(of)).toEqual([]);
    expect(extrasSchema.safeParse([of]).success).toBe(true);
    const art = figureArt(figure(of));
    expect(art.width).toBeLessThanOrEqual(420);
    expect(JSON.stringify(art)).not.toMatch(/NaN|Infinity|null/);
    for (const l of art.letters ?? []) {
      expect(l.x).toBeGreaterThanOrEqual(0);
      expect(l.x).toBeLessThanOrEqual(art.width);
    }
    expect(describe(figure(of)).length).toBeGreaterThan(20);
  });

  it.each(EXTRA_STARTERS.map((s) => [s.label, s.of] as const))("stays sound however far %s is dragged", (_, of) => {
    for (const handle of handlesOf(figure(of))) {
      for (const to of [{ x: -5000, y: -5000 }, { x: 5000, y: 5000 }, { x: handle.x + 9, y: handle.y - 9 }]) {
        const next = handle.move?.(to);
        if (next?.kind !== "extra") continue;
        expect(extrasSchema.safeParse([next.of]).success, handle.id).toBe(true);
        if (!["boxes", "apparatus"].includes(of.type)) expect(extraFaults(next.of).filter((f) => !/ends? after/.test(f)), handle.id).toEqual([]);
      }
      const nudged = handle.nudge?.(1, 1);
      if (nudged?.kind === "extra") expect(extrasSchema.safeParse([nudged.of]).success, handle.id).toBe(true);
    }
  });

  it("draws every piece of apparatus, gate and solid", () => {
    for (const what of THINGS) expect(canDraw(figure({ type: "apparatus", title: "", things: [{ what, text: "Label", liquid: true, across: 0, up: 0 }] })), what).toBe(true);
    for (const shape of ["cuboid", "cylinder", "cone", "sphere", "hemisphere", "pyramid", "prism"] as const) expect(canDraw(figure({ ...starter("solid"), shape })), shape).toBe(true);
  });

  it("puts every electron on the diagram", () => {
    const { shapes } = figureArt(figure({ type: "atom", title: "", outer: false, shared: 0, atoms: [{ symbol: "Ca", shells: "2,8,8,2", charge: "" }] }));
    expect(shapes.length - 1 - 4).toBe(20);
    const water: Extra = { type: "atom", title: "", outer: true, shared: 2, atoms: [{ symbol: "H", shells: "1", charge: "" }, { symbol: "O", shells: "2,6", charge: "" }, { symbol: "H", shells: "1", charge: "" }] };
    expect(extraFaults(water)).toEqual([]);
    expect(figureArt(figure(water)).shapes.length - 1 - 3).toBe(8);
  });

  it.each<[string, Extra]>([
    ["box plot values out of order", { ...starter("box"), plots: [{ name: "", low: 50, q1: 20, median: 30, q3: 40, high: 60 }] }],
    ["overlapping bars", { ...starter("histogram"), bars: [{ from: 0, to: 10, height: 1 }, { from: 5, to: 15, height: 1 }] }],
    ["a pie with nothing in it", { ...starter("pie"), slices: [{ name: "A", value: 0 }] }],
    ["an arrow to nowhere", { ...starter("boxes"), arrows: [{ from: 1, to: 20, text: "", style: "arrow" }] }],
    ["too many electrons", { ...starter("atom"), atoms: [{ symbol: "X", shells: "3", charge: "" }] }],
    ["a scale that does not divide", { ...starter("scale"), max: 47 }],
    ["a symbol worth nothing", { ...starter("pictogram"), each: 0 }],
  ])("explains %s and will not draw it", (_, of) => {
    expect(extraFaults(of).length).toBeGreaterThan(0);
    expect(canDraw(figure(of))).toBe(false);
  });

  it("splits a pie between two neighbours without changing the total", () => {
    const of = starter("pie");
    const next = handlesOf(figure(of))[0].nudge!(1, 0).of as typeof of;
    expect(next.slices.map((s) => s.value)).toEqual([13, 14, 9]);
  });

  it("refuses unknown fields and words that are too long", () => {
    expect(extrasSchema.safeParse([{ ...starter("pie"), extra: 1 }]).success).toBe(false);
    expect(extrasSchema.safeParse([{ ...starter("pie"), title: "x".repeat(121) }]).success).toBe(false);
  });
});
