import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import HowItWorks from "@/app/(marketing)/how-it-works/page";
import Subjects from "@/app/(marketing)/subjects/page";
import { SUBJECTS } from "@/lib/curriculum";
import { samplesFor } from "@/lib/public-samples";
import { SAMPLE_PDF } from "@/lib/sample-paper";
import { subjectPath } from "@/lib/subject-pages";

it("lists every available subject guide once before hydration, with a labelled search field", () => {
  const html = renderToStaticMarkup(createElement(Subjects));
  expect(html).toContain('type="search"');
  expect(html).toContain("Search subjects");
  expect(html).toContain("Free");
  for (const s of SUBJECTS) {
    expect(html.split('href="' + subjectPath(s) + '"').length - 1, s.name).toBe(s.available ? 1 : 0);
  }
});

it("shows a self-contained example on How it works and keeps the full paper", () => {
  const html = renderToStaticMarkup(createElement(HowItWorks));
  const exercise = samplesFor(SUBJECTS.find(s => s.id === "ccea-business")!).find(s => s.level === "A2")!;
  expect(html).toContain(exercise.context);
  expect(html).toContain(exercise.questions[0][0]);
  expect(html).toContain(exercise.questions[0][1]);
  expect(html).toContain('href="' + SAMPLE_PDF + '"');
  expect(html).toContain('href="/subjects"');
  expect(html).toContain('href="/ccea-business#free-practice"');
  expect(html).not.toContain("two minutes");
});
