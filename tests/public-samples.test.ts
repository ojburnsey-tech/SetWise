import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { PublicSamples } from "@/components/public-samples";
import { SUBJECTS, levelsOf } from "@/lib/curriculum";
import { LEVELS } from "@/lib/curriculum/levels";
import { samplePdf } from "@/lib/export/public-sample";
import { exercises, samplesFor, sampleFile } from "@/lib/public-samples";
import { publicFiles } from "@/lib/public-samples/files";
import { starterFor } from "@/lib/starters";
import { subjectPath } from "@/lib/subject-pages";

vi.mock("server-only", () => ({}));

const live = SUBJECTS.filter(s => s.available);
const samples = live.flatMap(samplesFor);
const sides = ["questions", "answers"] as const;

describe("original public practice", () => {
  it("covers precisely the courses offered, including both levels of Business", () => {
    for (const level of LEVELS) {
      const ids = live.filter(s => levelsOf(s).includes(level)).map(s => s.id);
      expect(Object.keys(exercises[level]).sort()).toEqual(ids.sort());
    }
    expect(samples).toHaveLength(live.flatMap(levelsOf).length);
    expect(samplesFor({ ...live[0], available: false })).toEqual([]);
    expect(samplesFor({ ...live[0], id: "constructor" })).toEqual([]);
    expect(samplesFor({ ...live[0], units: [] })).toEqual([]);
  });

  it("has distinct exercises with two worked examples, a teaching prompt and no signed-in quiz questions", () => {
    const titles = new Set<string>();
    const questions = new Set<string>();
    const privateQuestions = new Set(live.flatMap(s => levelsOf(s).flatMap(l => starterFor(s.id + ":" + l)?.items.map(([q]) => q))));
    for (const sample of samples) {
      expect(titles.has(sample.title), sample.title).toBe(false);
      titles.add(sample.title);
      expect(sample.context.length).toBeGreaterThan(30);
      expect(sample.followUp.length).toBeGreaterThan(25);
      expect(sample.questions).toHaveLength(2);
      for (const [q, a] of sample.questions) {
        expect(q.length, sample.title).toBeGreaterThan(15);
        expect(a.length, q).toBeGreaterThan(10);
        expect(privateQuestions.has(q), q).toBe(false);
        expect(questions.has(q), q).toBe(false);
        questions.add(q);
      }
    }
  });

  it("serves fixed, unambiguous filenames only", () => {
    expect(publicFiles.size).toBe(samples.length * sides.length);
    for (const sample of samples) {
      for (const side of sides) {
        const name = sampleFile(sample, side);
        expect(name).toMatch(/^setandmark-[a-z0-9-]+-(questions|answers)\.pdf$/);
        expect(publicFiles.get(name)).toEqual({ sample, side });
      }
    }
    for (const name of ["__proto__", "toString", "../../teacher.pdf", "setandmark-business-as-questions.pdf/extra", ""]) {
      expect(publicFiles.has(name)).toBe(false);
    }
  });

  it.each(live.map(s => [subjectPath(s), s] as const))("renders the exercises and both files without JavaScript on %s", (_, subject) => {
    const group = samplesFor(subject);
    expect(group.map(s => s.level)).toEqual(levelsOf(subject));
    const html = renderToStaticMarkup(createElement(PublicSamples, { subject }));
    for (const sample of group) {
      const unit = subject.units.find(u => u.level === sample.level && u.code === sample.unit);
      expect(unit?.topics).toContain(sample.topic);
      for (const side of sides) expect(html).toContain('href="/samples/' + sampleFile(sample, side) + '"');
      expect(html).toContain("<details");
    }
    expect(html).not.toMatch(/<script|<form|\/sign-in|\/api\//);
  });

  it("makes separate A4 question and answer PDFs", async () => {
    const sample = samples.find(s => s.level === "GCSE")!;
    for (const side of sides) {
      const pdf = (await samplePdf(sample, side)).toString("latin1");
      expect(pdf.slice(0, 5)).toBe("%PDF-");
      expect(pdf.match(/\/Type \/Page\b/g)).toHaveLength(1);
      expect(pdf).toMatch(/\/MediaBox \[0 0 595\.\d+ 841\.\d+\]/);
    }
  });

  it("marks the Irish-medium exercise for readers while leaving English questions in English", async () => {
    const gaeilge = live.find(s => s.id === "ccea-gcse-gaeilge")!;
    const html = renderToStaticMarkup(createElement(PublicSamples, { subject: gaeilge }));
    expect(html).toMatch(/<h3[^>]*lang="ga"[^>]*>Obair sa leabharlann/);
    expect(html).toContain('<span lang="ga">Saol na hoibre</span>');
    expect(html.match(/<ol[^>]*lang="ga"/g)).toHaveLength(2);
    const irish = live.find(s => s.id === "ccea-gcse-irish")!;
    for (const [subject, language] of [[gaeilge, "ga"], [irish, "en-GB"]] as const) {
      const [sample] = samplesFor(subject);
      const pdf = (await samplePdf(sample, "questions")).toString("latin1");
      expect(pdf).toContain("/Lang (" + language + ")");
    }
  });
});
