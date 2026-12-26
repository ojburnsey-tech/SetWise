import { expect, it } from "vitest";
import { subjectLevelOptions, type SubjectOption } from "@/lib/subject-options";
import { rankedSubjects } from "@/lib/studio/subject-ranking";

const options = subjectLevelOptions();

it("lists Mathematics before Further Mathematics with qualification, board and alias in either order", () => {
  for (const search of ["gcse maths", "Maths GCSE", "gcse Mathem", "CCEA GCSE Mathematics"]) {
    const shown = rankedSubjects(options, search, "all");
    expect(shown.map(o => o.name).slice(0,2)).toEqual(["Mathematics","Further Mathematics"]);
    expect(shown.every(o => o.level === "GCSE")).toBe(true);
  }
  expect(rankedSubjects(options, "further maths", "GCSE")[0].name).toBe("Further Mathematics");
  expect(rankedSubjects(options, "GCSE PE", "all")[0].name).toBe("Physical Education");
});

it("prefers exact names and leading matches, leaving an unfiltered list in its original order", () => {
  const choices = ["Applied Science", "Science and Society", "Science"].map<SubjectOption>(name => ({
    name, board: "CCEA", level: "AS", value: name,
  }));
  expect(rankedSubjects(choices, "AS level science", "all").map(o => o.name)).toEqual(["Science","Science and Society","Applied Science"]);
  expect(rankedSubjects(choices, "sci", "AS")[0].name).toBe("Science");
  expect(rankedSubjects(choices, "AS", "all")).toEqual(choices);
  expect(rankedSubjects(options, "", "all")).toEqual(options);
  expect(rankedSubjects(choices, "science", "GCSE")).toEqual([]);
});
