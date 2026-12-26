import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import sharp from "sharp";
import { DESIGNS, type DesignId } from "@/lib/designs";
import { writeLatex } from "@/lib/designs/latex-files";
import { DESIGN_SAMPLES } from "@/lib/designs/samples";
import { DESIGN_WRITERS, layoutBrief } from "@/lib/designs/writer";
import { renderDocx } from "@/lib/export/docx";
import { renderPdf } from "@/lib/export/pdf";
import { planSchemaFor, questionSchemaFor } from "@/lib/ai/general/visuals";
import { planPrompt, questionPrompt, systemPrompt } from "@/lib/ai/prompts";
import { planSchema, questionSchema, type Plan } from "@/lib/ai/schemas";
import { definition } from "@/lib/curriculum/catalogue";
import { caseStudyFor, type PaperRequest } from "@/lib/papers/types";
import { SAMPLE_PAPER } from "@/lib/sample-paper";
import { MINIMAL, builtInTemplate } from "@/lib/templates";

const [mode, target] = process.argv.slice(2);
const FONT_FILES: Record<DesignId, string[]> = { chambers: ["STIXTwoText"], datum: ["B612"], route: ["Overpass"], copybook: ["Besley", "Literata"], raffle: ["Lexend", "BowlbyOne"], fanfold: ["SplineSans", "SplineSansMono"], broadsheet: ["Newsreader", "FrankRuhlLibre"], label: ["Archivo", "ArchivoBlack"], phrasebook: ["Rubik"], numeral: ["SchibstedGrotesk"], stave: ["LibreCaslonText"], divider: ["Hind"], bib: ["Saira"], swatch: ["Barlow", "BarlowCondensed"], airmail: ["BricolageGrotesque"], brace: ["SourceSerif4"], dial: ["RedHatText", "RedHatDisplay"], tally: ["InstrumentSans"], highlighter: ["AtkinsonHyperlegible"], mosaic: ["Jost"], form: ["PublicSans"], column: ["Figtree"], marble: ["CrimsonPro"], tartan: ["ZillaSlab"], skyline: ["Outfit"], constellation: ["Spectral"], crossword: ["LibreFranklin"], jigsaw: ["Nunito"], stitch: ["Bitter"], ruler: ["IBMPlexSans"], flap: ["WorkSans", "ArchivoNarrow"], sprig: ["AlegreyaSans"] };
const json = (value: unknown) => JSON.stringify(value, null, 2) + "\n";

function sampleOptions(id: DesignId) {
  const { content, levelLabel, subjectLabel } = DESIGN_SAMPLES[id];
  return { content, levelLabel, subjectLabel, style: builtInTemplate(id) ?? MINIMAL };
}

function pages(pdf: Buffer, wanted: number[], height: number) {
  const folder = mkdtempSync(join(tmpdir(), "setwise-"));
  writeFileSync(join(folder, "in.pdf"), new Uint8Array(pdf));
  execFileSync("pdftoppm", ["-png", "-scale-to", `${height}`, "-l", `${Math.max(...wanted)}`, join(folder, "in.pdf"), join(folder, "page")]);
  const files = readdirSync(folder).filter((f) => f.endsWith(".png")).sort();
  return { found: wanted.filter((n) => files[n - 1]).map((n) => join(folder, files[n - 1])), clear: () => rmSync(folder, { recursive: true }) };
}

async function savePreviews(id: string, paper: Buffer, scheme: Buffer) {
  const folder = join("public/templates", id);
  mkdirSync(folder, { recursive: true });
  const a = pages(paper, [1, 2], 1400);
  const b = pages(scheme, [1], 1400);
  for (const [i, file] of [...a.found.slice(0, 2), ...b.found].entries()) await sharp(file).webp({ quality: 84 }).toFile(join(folder, `${i + 1}.webp`));
  a.clear();
  b.clear();
}

async function previews() {
  const minimal = { content: SAMPLE_PAPER, style: MINIMAL, levelLabel: "AS", subjectLabel: "Business Studies" };
  await savePreviews("minimal", await renderPdf({ ...minimal, what: "paper" }), await renderPdf({ ...minimal, what: "markscheme" }));
  for (const { id } of DESIGNS) await savePreviews(id, await renderPdf({ ...sampleOptions(id), what: "paper" }), await renderPdf({ ...sampleOptions(id), what: "markscheme" }));
}

function requests(id: DesignId) {
  const { content, request } = DESIGN_SAMPLES[id];
  const req: PaperRequest = {
    board: "CCEA",
    ...request,
    topics: [...new Set(content.questions.flatMap((q) => q.parts.map((p) => p.topic ?? q.topic)))],
    minutes: content.minutes,
    marks: content.totalMarks,
    includeModelAnswers: content.questions.some((q) => q.modelAnswer),
  };
  const plan: Plan = {
    title: content.title,
    instructions: content.instructions,
    caseStudies: content.caseStudies.map((cs) => ({ title: cs.title, body: cs.body, tables: cs.tables ?? (cs.data ? [cs.data] : []) })),
    outline: content.questions.map((q) => ({
      number: q.number,
      caseStudyIndex: caseStudyFor(content, q),
      topic: q.topic,
      commandWord: q.commandWord,
      parts: q.parts.map((p) => ({ label: p.label, marks: p.marks, topic: p.topic, commandWord: p.commandWord, focus: p.text.split("\n")[0], evidenceFor: null, evidenceAgainst: null })),
    })),
  };
  const general = Boolean(definition(req.subject));
  const body = (schema: Parameters<typeof zodOutputFormat>[0], prompt: string) => ({
    model: "claude-sonnet-5-6",
    max_tokens: 16000,
    system: [{ type: "text", text: systemPrompt(req.subject), cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: prompt }],
    output_config: { effort: "medium", format: zodOutputFormat(schema) },
  });
  return {
    plan: body(general ? planSchemaFor(req.subject) : planSchema, planPrompt(req) + layoutBrief(id, "plan")),
    question: body(general ? questionSchemaFor(req.subject) : questionSchema, questionPrompt(req, plan, 0) + "\n" + layoutBrief(id, "question")),
  };
}

async function pack(root: string) {
  for (const design of DESIGNS) {
    const { id } = design;
    const folder = join(root, id);
    mkdirSync(join(folder, "fonts"), { recursive: true });
    const options = sampleOptions(id);
    for (const what of ["paper", "markscheme"] as const) {
      const name = what === "paper" ? "paper" : "mark-scheme";
      const pdf = await renderPdf({ ...options, what });
      writeFileSync(join(folder, `${name}.pdf`), new Uint8Array(pdf));
      writeFileSync(join(folder, `${name}.docx`), new Uint8Array(await renderDocx({ ...options, what })));
    }
    writeFileSync(join(folder, "paper-large-print.pdf"), new Uint8Array(await renderPdf({ ...options, what: "paper", enlarged: true })));
    const { plan, question } = requests(id);
    writeFileSync(join(folder, "sonnet-plan-request.json"), json(plan));
    writeFileSync(join(folder, "sonnet-question-request.json"), json(question));
    writeFileSync(join(folder, "example-content.json"), json(options.content));
    writeFileSync(join(folder, "writing-brief.md"), `# ${design.name}: writing brief for Sonnet 5.6\n\n${design.summary} Suits ${design.suits.toLowerCase()}.\n\n## When it plans the paper\n\n${DESIGN_WRITERS[id].plan.replaceAll("\n", "\n\n")}\n\n## When it writes each question\n\n${DESIGN_WRITERS[id].question.replaceAll("\n", "\n\n")}\n`);
    for (const file of readdirSync("assets/fonts/designs").filter((f) => FONT_FILES[id].some((family) => f.startsWith(`${family}-`)))) copyFileSync(join("assets/fonts/designs", file), join(folder, "fonts", file));
    const { content, levelLabel, subjectLabel } = options;
    writeLatex(join(folder, "latex"), { id, content, levelLabel, subjectLabel }, FONT_FILES[id]);
  }
}

async function main() {
  if (mode === "previews") return previews();
  if (mode === "pack" && target) return pack(target);
  throw new Error("Use previews, or pack followed by a folder");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
