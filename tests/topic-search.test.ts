import { expect, it } from "vitest";
import { getUnit } from "@/lib/curriculum";
import { topicsMatching } from "@/lib/topic-search";

it("offers papers on topics in the teacher's own subjects", () => {
  const [first] = topicsMatching(["global"], ["ccea-business:A2"]);
  expect(first).toMatchObject({ topic: "Globalisation", unitCode: "A2 2" });
  const params = new URL(first.href, "https://example.com").searchParams;
  expect(params.get("subject")).toBe("ccea-business:A2");
  expect(getUnit("ccea-business", params.get("unit")!)!.topics).toContain(params.get("topic"));
  expect(topicsMatching(["global"], ["ccea-business:AS"])).toEqual([]);
});

it("matches the start of words in any order and ignores very short searches", () => {
  expect(topicsMatching(["cult", "ethics"], ["ccea-business:A2"])[0].topic).toBe("Business ethics and organisational culture");
  expect(topicsMatching(["lobal"], ["ccea-business:A2"])).toEqual([]);
  expect(topicsMatching(["a"], ["ccea-business:A2"])).toEqual([]);
  expect(topicsMatching(["global"], ["not-a-subject:A2", "ccea-business"])).toEqual([]);
});
