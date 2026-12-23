import { expect, it } from "vitest";
import { SUBJECTS } from "@/lib/curriculum";
import { subjectLevelOptions } from "@/lib/subject-options";
import { starterFor, starterOptions, selectQuestions, replaceQuestion, orderFor } from "@/lib/starters";

it("has an original ten-minute set for every available course and no duplicate prompts within a set", () => {
  const live = subjectLevelOptions();
  const keys = starterOptions().map(s => s.value);
  expect(keys.sort()).toEqual(live.map(s => s.value).sort());
  const titles = new Set<string>();
  for (const { value } of live) {
    const set = starterFor(value)!;
    expect(set.title, value).toBeTruthy();
    expect(set.teacher.length, value).toBeGreaterThan(45);
    expect(set.items, value).toHaveLength(6);
    expect(set.minutes).toBe(10);
    expect(new Set(set.items.map(item => item[0])).size).toBe(6);
    expect(titles.has(set.title), value).toBe(false);
    titles.add(set.title);
    for (const [question, answer] of set.items) {
      expect(question.trim().length, value).toBeGreaterThan(10);
      expect(answer.trim(), question).toBeTruthy();
      expect(question.length, question).toBeLessThanOrEqual(120);
      expect(answer.length, answer).toBeLessThanOrEqual(108);
      expect(question + answer).not.toMatch(/\b(?:undefined|null|lorem ipsum|TODO|model answer|as an AI)\b/i);
    }
  }
});

it("respects availability and rejects invented subject, level and object keys", () => {
  const first = SUBJECTS.find(s => s.available)!;
  const key = first.id + ":" + first.units[0].level;
  expect(starterFor(key, [{ ...first, available: false }])).toBeNull();
  expect(starterOptions([])).toEqual([]);
  for (const fake of ["__proto__","constructor","nosuch:GCSE",first.id + ":wrong"]) {
    expect(starterFor(fake)).toBeNull();
  }
});

it("keeps the board, handout and answer key aligned through repeated swaps and reordering", () => {
  expect(orderFor()).toEqual([0,1,2,3,4]);
  for (const bad of ["", "01234x", "11234", "06543", "abcde", "012345", "1234\n"]) {
    expect(orderFor(bad)).toBeNull();
  }
  const set = starterFor(starterOptions()[0].value)!;
  let order = orderFor("54321")!;
  for (let i = 0; i < 15; i++) {
    const next = replaceQuestion(order, i % 5);
    expect(new Set(next).size).toBe(5);
    expect(next.filter((n, idx) => n !== order[idx])).toHaveLength(1);
    const chosen = selectQuestions(set, next);
    expect(chosen).toEqual(next.map(n => set.items[n]));
    expect(orderFor(next.join(""))).toEqual(next);
    order = next;
  }
});
