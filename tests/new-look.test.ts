import { describe, expect, it } from "vitest";
import { CLASS_COLOURS, NO_CLASS_COLOUR, classColours, mixColour, shortClassName } from "@/lib/class-colours";
import { madeOn, paperMeta, paperNote } from "@/lib/papers/summary";
import type { PaperRequest } from "@/lib/papers/types";

const made = (n: number) => Array.from({ length: n }, (_, i) => ({ id: `class-${i}`, createdAt: new Date(2026, 8, i + 1) }));

function contrastWithWhite(hex: string) {
  const [r, g, b] = [1, 3, 5]
    .map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05);
}

describe("class colours", () => {
  it("keeps white text readable on every colour", () => {
    for (const colour of [...CLASS_COLOURS, NO_CLASS_COLOUR]) expect(contrastWithWhite(colour)).toBeGreaterThanOrEqual(4.5);
  });

  it("gives the first eight classes different colours", () => {
    expect(new Set(classColours(made(8)).values()).size).toBe(8);
    expect(classColours(made(20)).size).toBe(20);
  });

  it("keeps a class's colour when classes are reordered or added", () => {
    const before = classColours(made(5));
    const after = classColours(made(9).reverse());
    for (const [id, colour] of before) expect(after.get(id)).toBe(colour);
  });

  it("blends from one colour to the next", () => {
    expect(mixColour("#000000", "#ffffff", 0)).toBe("rgb(0 0 0)");
    expect(mixColour("#000000", "#ffffff", 0.5)).toBe("rgb(128 128 128)");
    expect(mixColour("#000000", "#ffffff", 1)).toBe("rgb(255 255 255)");
  });

  it("shortens names that start with a class code", () => {
    expect(shortClassName("13B Business")).toBe("13B");
    expect(shortClassName(" Evening group ")).toBe("Evening group");
  });
});

describe("paper captions", () => {
  const now = new Date("2026-07-02T09:00:00Z");

  it("counts days by the clock in Belfast", () => {
    expect(madeOn(new Date("2026-07-01T23:30:00Z"), now)).toBe("today");
    expect(madeOn(new Date("2026-07-01T22:30:00Z"), now)).toBe("yesterday");
    expect(madeOn(new Date("2026-06-20T12:00:00Z"), now)).toBe("20 Jun");
    expect(madeOn(new Date("2025-06-20T12:00:00Z"), now)).toBe("20 Jun 2025");
  });

  it("uses the marks on the paper once it is written", () => {
    const request = { kind: "class-test", marks: 40 } as unknown as PaperRequest;
    const createdAt = new Date();
    expect(paperMeta({ request, createdAt, preview: null })).toContain("40 marks, today");
    expect(paperMeta({ request, createdAt, preview: { marks: 38 } as never })).toContain("38 marks");
  });

  it("only notes papers that are not ready", () => {
    expect(paperNote("ready")).toBeNull();
    expect(paperNote("failed")).toBe("Didn't finish");
    expect(paperNote("generating")).toBe("Being written");
  });
});
