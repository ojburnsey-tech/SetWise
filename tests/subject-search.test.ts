import { expect, it } from "vitest";
import { subjectLevelOptions } from "@/lib/subject-options";
import { matchSubject } from "@/lib/subject-search";

function search(query: string) {
  return subjectLevelOptions().filter(o => matchSubject(query, o.name, [o.level], o.board)).map(o => o.value);
}

it("finds a course regardless of word order, case, abbreviations and hyphens", () => {
  expect(search("  A2  business STUDIES ")).toEqual(["ccea-business:A2"]);
  expect(search("CCEA A-level software")).toEqual(["ccea-software-systems-development:AS", "ccea-software-systems-development:A2"]);
  expect(search("Chemistry AS level")).toEqual(["ccea-chemistry:AS"]);
  expect(search("a level maths further")).toEqual(["ccea-further-mathematics:AS", "ccea-further-mathematics:A2"]);
  expect(search("GCSE Art & Design")).toEqual(["ccea-gcse-art-and-design:GCSE"]);
  expect(search("GCSE PE")).toEqual(["ccea-gcse-physical-education:GCSE"]);
  expect(search("SSD")).toEqual(["ccea-software-systems-development:AS", "ccea-software-systems-development:A2"]);
});

it("keeps GCSE, AS and A2 distinct and matches a whole public guide", () => {
  expect(search("AS")).toEqual(subjectLevelOptions().filter(o => o.level === "AS").map(o => o.value));
  expect(matchSubject("French A2", "French", ["AS", "A2"], "CCEA")).toBe(true);
  expect(matchSubject("French GCSE", "French", ["AS", "A2"], "CCEA")).toBe(false);
  expect(search("")).toHaveLength(subjectLevelOptions().length);
  expect(search("no such course")).toEqual([]);
  expect(search(".*[")).toEqual([]);
});
