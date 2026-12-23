import { expect, it, vi } from "vitest";
import { strFromU8, unzipSync } from "fflate";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { MINIMAL } from "@/lib/templates";
import { adaptPaper, pupilPaper, simplify, copySettings, copyName } from "@/lib/studio/copies";

vi.mock("server-only", () => ({}));

it("uses plainer words while keeping command, count, technical terms, names, conditions and figures", () => {
  const text = "Evaluate whether Longer Term should utilise £5,300.50 in order to raise the operating profit margin by 2.4% if sales fall.";
  expect(simplify(text, ["Longer Term", "operating profit margin"])).toBe("Evaluate whether Longer Term should use £5,300.50 to raise the operating profit margin by 2.4% if sales fall.");
  expect(simplify("Analyse two ways in which working capital could affect A.", [])).toBe("Analyse two ways working capital could affect A.");
  expect(simplify("State the meaning of ‘utilise’.", [])).toBe("State the meaning of ‘utilise’.");
  expect(simplify("Identify two benefits.", [])).toBe("Identify two benefits.");
});

it("removes the scheme, model, edit history and private data from every copy", () => {
  const paper = structuredClone(SAMPLE_PAPER);
  paper.questions[0].parts[0].originalText = "Private draft";
  paper.questions[0].modelAnswer = "Marker only";
  paper.questions[0].markScheme[0].guidance.push("Private answer");
  const before = structuredClone(paper);
  for (const plain of [false, true]) for (const scaffold of [false, true]) for (const large of [false, true]) {
    const adapted = adaptPaper(pupilPaper(paper), { plain, scaffold, large });
    expect(adapted.content.caseStudies).toEqual(paper.caseStudies);
    expect(adapted.content.totalMarks).toBe(paper.totalMarks);
    expect(adapted.content.questions[0].parts.map(p => [p.label,p.marks])).toEqual(paper.questions[0].parts.map(p => [p.label,p.marks]));
    expect(JSON.stringify(adapted)).not.toMatch(/Private|Marker only/);
    expect(adapted.content.questions[0].markScheme).toEqual([]);
    expect(adapted.content.questions[0].parts[0].text.includes("Check the units")).toBe(scaffold);
    expect(adapted.content.questions[0].parts.at(-1)?.text.includes("weigh")).toBe(scaffold);
    expect(adapted.changes > 0).toBe(plain);
  }
  expect(paper).toEqual(before);
});

it("does not change conditions or confuse large print with a reading intervention", () => {
  const settings = copySettings(new URLSearchParams("large=1&plain=no&scaffold=0&what=both"));
  expect(settings).toEqual({ large: true, plain: false, scaffold: false });
  expect(copyName(settings)).toMatch(/large print/i);
  expect(adaptPaper(SAMPLE_PAPER, settings).content).toEqual(pupilPaper(SAMPLE_PAPER));
});

it("puts support with the question and leaves every multiple choice option unchanged", () => {
  const paper = structuredClone(SAMPLE_PAPER);
  const part = paper.questions[0].parts[0];
  const options = "\r\nA. Prior to the sale\r\nB. When the invoice is sent\r\nC. Subsequent to the sale";
  part.commandWord = "Identify";
  part.text = "Identify when the shop is able to check the stock." + options;
  const copy = adaptPaper(paper, { plain: true, scaffold: true, large: true });
  const edited = copy.content.questions[0].parts[0];
  expect(edited.text).toBe("Identify when the shop can check the stock. Plan your answer. Read every option before choosing." + options);
  expect(edited.answerLines).toBe(part.answerLines);
  expect(edited.marks).toBe(part.marks);
});

it.each(["plain","scaffold","large"] as const)("exports %s in Word and PDF with no key", async mode => {
  const settings = { large: mode === "large", plain: mode === "plain", scaffold: mode === "scaffold" };
  const { content } = adaptPaper(SAMPLE_PAPER, settings);
  const opts = { content, style: MINIMAL, enlarged: settings.large, levelLabel: "AS", subjectLabel: "Subject", what: "paper" as const };
  const xml = strFromU8(unzipSync(await renderDocx(opts))["word/document.xml"]);
  expect(xml).not.toMatch(/Mark scheme|Model answer/);
  expect(xml.includes("Check the units")).toBe(settings.scaffold);
  expect(xml.includes("Using the data, calculate")).toBe(!settings.plain);
  if (settings.large) expect(xml).toContain('w:sz w:val="32"');
  expect((await renderPdf(opts)).slice(0,4).toString()).toBe("%PDF");
}, 30000);

it("starts the planning prompt on its own line after an equation", () => {
  const paper = structuredClone(SAMPLE_PAPER);
  paper.questions[0].parts[0].text = "Solve these simultaneous equations.\ny = x + 1\nx² + y² = 13";
  const { content } = adaptPaper(paper, { plain: false, scaffold: true, large: false });
  expect(content.questions[0].parts[0].text).toMatch(/x² \+ y² = 13\nPlan your answer\. /);
});
