import { expect, it } from "vitest";
import { checkAction } from "@/lib/action-input";

it("rejects malformed calls before record lookup", () => {
  for (const value of ["", "../other", null, 42, {}, "a".repeat(129)]) {
    expect(() => checkAction([value])).toThrow("Invalid record");
  }
  expect(() => checkAction(["ok"], undefined)).toThrow("Invalid form");
  expect(() => checkAction(["ok"], new FormData())).not.toThrow();
});

it("rejects oversized text, embedded nulls and unexpected file fields", () => {
  const form = new FormData();
  for (const text of ["x".repeat(8001), "a\0b"]) {
    form.set("note", text);
    expect(() => checkAction([], form)).toThrow("Invalid form field");
  }
  form.set("note", new Blob(["text"]));
  expect(() => checkAction([], form)).toThrow("Invalid form field");
});
