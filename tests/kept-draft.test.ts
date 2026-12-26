import { beforeEach, expect, it, vi } from "vitest";
import { keepDraft, readDraft } from "@/lib/studio/kept-draft";
import { blankPart } from "@/lib/studio/editing";

const draft = { parts: [{ ...blankPart(0), text: "Half-finished wording" }], modelAnswer: "" };

beforeEach(() => {
  const held = new Map<string, string>();
  vi.stubGlobal("sessionStorage", { getItem: (k: string) => held.get(k) ?? null, setItem: (k: string, v: string) => held.set(k, v), removeItem: (k: string) => held.delete(k) });
});

it("gives back an unsaved draft for the same paper and version only", () => {
  keepDraft("a", { version: "1", number: 2, draft });
  expect(readDraft("a", "1")).toEqual({ version: "1", number: 2, draft });
  expect(readDraft("a", "2")).toBeNull();
  expect(readDraft("b", "1")).toBeNull();
  keepDraft("a", null);
  expect(readDraft("a", "1")).toBeNull();
});

it("carries on when storage is damaged or blocked", () => {
  sessionStorage.setItem("setwise:draft:a", "{broken");
  expect(readDraft("a", "1")).toBeNull();
  vi.stubGlobal("sessionStorage", { getItem() { throw new Error("Blocked"); }, setItem() { throw new Error("Blocked"); } });
  expect(readDraft("a", "1")).toBeNull();
  expect(() => keepDraft("a", { version: "1", number: 1, draft })).not.toThrow();
});
