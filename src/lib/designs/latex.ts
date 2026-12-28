import { figureArt, figureTitle, figuresOf, type Figure } from "@/lib/figures";
import { codeLines, listingTitle, printTables, type Exhibits, type DataTable, type Listing, type PaperContent } from "@/lib/papers/types";
import { command, guide } from "./highlighter/ink";
import type { DesignId } from "./index";
import { clip, columnWeights, narrowEnough, numberColumns, paragraphs, passages, plainLabel, printQuestion, quoted, schemeEntry, splitCredit, type PrintPart } from "./kit";
import { isSubheading } from "@/lib/papers/subheading";

const SPECIAL: Record<string, string> = { "\\": "\\textbackslash{}", "{": "\\{", "}": "\\}", $: "\\$", "&": "\\&", "#": "\\#", _: "\\_", "%": "\\%", "^": "\\textasciicircum{}", "~": "\\textasciitilde{}" };

export const escapeLatex = (text: string) => text.replace(/[\\{}$&#_%^~]/g, (found) => SPECIAL[found]);

const flat = (text: string) => escapeLatex(text.replace(/\s+/g, " ").trim());
const prose = (text: string) => paragraphs(text).map(escapeLatex).join("\n\n");
const cell = (text: string) => flat(text).replace(/^(?=[[*])/, "{}");
const indent = (text: string, by = "  ") => text.replace(/^(?=.)/gm, by);

const WIDE: Partial<Record<DesignId, number>> = { raffle: 8, phrasebook: 8 };
const ROWS: Partial<Record<DesignId, number>> = { raffle: 14, phrasebook: 14 };

function table(data: DataTable, id: DesignId) {
  const most = ROWS[id] ?? 22;
  const weights = columnWeights(data);
  const smallest = Math.min(...weights);
  const right = numberColumns(data);
  const spec = data.columns.map((_, i) => `X[${(weights[i] / smallest).toFixed(1)},${right[i] ? "r" : "l"}]`).join("");
  const row = (cells: string[]) => `  ${data.columns.map((_, i) => cell(cells[i] ?? "")).join(" & ")} \\\\`;
  const groups = Array.from({ length: Math.max(1, Math.ceil(data.rows.length / most)) }, (_, i) => data.rows.slice(i * most, (i + 1) * most));
  return groups.map((rows, i) => [
    ...(data.caption ? [`\\tablecaption{${flat(data.caption)}${i ? " (continued)" : ""}}`] : []),
    `\\begin{datatable}{colspec={${spec}}}`,
    row(data.columns),
    ...rows.map(row),
    "\\end{datatable}",
  ].join("\n"));
}

function figure(of: Figure) {
  const art = figureArt(of);
  const title = figureTitle(of);
  const colour = (value: string) => `{rgb,255:red,${parseInt(value.slice(1, 3), 16)};green,${parseInt(value.slice(3, 5), 16)};blue,${parseInt(value.slice(5, 7), 16)}}`;
  const path = (d: string) => d
    .replace(/([MLCZ])/g, " $1 ").trim().split(/\s+/).join(" ")
    .replace(/M (\S+) (\S+)/g, "($1,$2)").replace(/L (\S+) (\S+)/g, "-- ($1,$2)")
    .replace(/C (\S+) (\S+) (\S+) (\S+) (\S+) (\S+)/g, ".. controls ($1,$2) and ($3,$4) .. ($5,$6)").replace(/Z/g, "-- cycle");
  const shapes = art.shapes.map((s) => {
    const look = [
      ...(s.fill && s.fill !== "none" ? [`fill=${colour(s.fill)}`] : []),
      ...(s.stroke ? [`draw=${colour(s.stroke)}`, `line width=${s.width ?? 1}bp`] : []),
      ...(s.dash ? [`dash pattern=${s.dash.split(" ").map((n, i) => `${i % 2 ? "off" : "on"} ${n}bp`).join(" ")}`] : []),
    ];
    return `\\path[${look.join(", ")}] ${path(s.d)};`;
  });
  const anchors = { start: "base west", middle: "base", end: "base east" };
  const letters = (art.letters ?? []).map((l) => `\\node[anchor=${anchors[l.anchor ?? "middle"]}, inner sep=0pt, font=\\sffamily${l.heavy ? "\\bfseries" : ""}\\fontsize{${l.size}bp}{${l.size}bp}\\selectfont] at (${l.x},${l.y}) {${escapeLatex(l.text)}};`);
  return [...(title ? [`\\tablecaption{${flat(title)}}`] : []), "\\begin{center}\\begin{tikzpicture}[x=1bp,y=-1bp]", ...[...shapes, ...letters].map((row) => `  ${row}`), "\\end{tikzpicture}\\end{center}"].join("\n");
}

const tables = (of: Exhibits, id: DesignId) => [...printTables(of, narrowEnough(of, 74) ? 12 : WIDE[id] ?? 5).flatMap((t) => table(t, id)), ...figuresOf(of).map(figure)];

function listing(l: Listing) {
  return [`\\begin{listing}{${flat(listingTitle(l))}}`, ...codeLines(l).map((line) => line.replaceAll("\u00a0", " ").trimEnd()), "\\end{listing}"].join("\n");
}

function keys(p: Pick<PrintPart, "marks"> & Partial<PrintPart>, letter: string) {
  const label = plainLabel(p.label ?? "");
  const wide = (p.lines ?? 0) > 7 || (p.ask?.length ?? 0) > 280 || p.options?.some((o) => o.text.length > 80);
  return [
    ...(label === letter ? [] : [`label={${escapeLatex(label)}}`]),
    `marks=${p.marks}`,
    ...(p.lines ? [`lines=${p.lines}`] : []),
    ...(p.lines && p.working ? ["working"] : []),
    ...(p.lines && /\b(draw|sketch|plot|construct)\b/i.test(p.ask ?? "") ? ["drawing"] : []),
    ...(wide ? ["wide"] : []),
  ].join(", ");
}

function ask(p: PrintPart, id: DesignId) {
  const found = id === "highlighter" ? command(p.ask, p.marks, p.command) : undefined;
  if (!found) return prose(p.ask);
  return prose(`${found.before}\ue000${found.word}\ue001${found.after}`).replace("\ue000", `\\command{${found.pen}}{`).replace("\ue001", "}");
}

const letter = (i: number) => "abcdefghijklmnopqrstuvwxyz"[i];

function preamble(o: LatexOptions) {
  const { content } = o;
  const scheme = o.what === "markscheme";
  return [
    "% !TEX program = lualatex",
    `\\documentclass[${o.id}${scheme ? ", scheme" : ""}${o.enlarged ? ", largeprint" : ""}]{setwise}`,
    "",
    "\\setpaper{",
    `  title={${flat(content.title)}},`,
    `  subject={${flat(`${o.levelLabel} ${o.subjectLabel}`)}},`,
    `  unit={${flat(content.unitLabel)}},`,
    `  minutes=${content.minutes},`,
    `  school={${flat(o.schoolName ?? "")}},`,
    "}",
    ...content.instructions.map((line) => `\\instruction{${flat(line)}}`),
    ...(o.id === "highlighter" && !scheme ? guide(content).map((row) => `\\keyword{${row.pen}}{${row.words.map(flat).join(", ")}}{${flat(row.hint)}}`) : []),
    "",
    "\\begin{document}",
    "\\maketitle",
  ];
}

function paper(o: LatexOptions) {
  const { content, id } = o;
  const sources = content.caseStudies.map((cs) => [
    `\\begin{source}{${flat(cs.title)}}`,
    ...cs.body.flatMap(passages).map((p) => isSubheading(p) ? `  \\passage{\\textbf{${escapeLatex(p)}}}` : `  \\passage{${escapeLatex(id === "broadsheet" ? quoted(p) : p).replace(/\n/g, "\\\\\n")}}`),
    ...tables(cs, id).map((t) => indent(t)),
    "\\end{source}",
  ].join("\n"));
  const questions = content.questions.map((question) => {
    const q = printQuestion(question);
    const stem = q.stem || q.hasExtras ? [
      "  \\begin{stem}",
      ...(q.stem ? [indent(prose(q.stem), "    ")] : []),
      ...tables(q.source, id).map((t) => indent(t, "    ")),
      ...(q.source.listings ?? []).map(listing),
      "  \\end{stem}",
    ] : [];
    const parts = q.parts.flatMap((p, i) => [
      `  \\begin{part}[${keys(p, letter(i))}]`,
      indent(ask(p, id), "    "),
      ...(p.options.length ? ["    \\begin{choices}", ...p.options.map((option) => `      \\choice{${flat(option.text)}}`), "    \\end{choices}"] : []),
      "  \\end{part}",
    ]);
    return [`\\begin{question}{${flat(q.topic)}}`, ...stem, ...parts, "\\end{question}"].join("\n");
  });
  return [...preamble(o), "", ...sources.flatMap((s) => [s, ""]), ...questions.flatMap((q) => [q, ""]), "\\end{document}", ""].join("\n");
}

function scheme(o: LatexOptions) {
  const questions = o.content.questions.map((q) => {
    const answers = q.markScheme.flatMap((m, i) => [
      `  \\begin{answer}[${keys({ marks: m.marks, label: q.parts.length > 1 ? m.label : "" }, letter(i))}${schemeEntry(q, m).text.length + m.guidance.join("").length > 620 || m.levels?.length || m.listings?.length ? ", wide" : ""}]{${flat(schemeEntry(q, m).text)}}`,
      ...(m.levels ?? []).map((l) => `    \\level{${flat(l.level)}}{${flat(l.marks)}}{${flat(l.descriptor)}}`),
      ...m.guidance.map((g) => {
        const line = splitCredit(g);
        if (line.denied) return `    \\deny{${flat(line.text)}}`;
        return line.marks === undefined ? `    \\guide{${flat(line.text)}}` : `    \\credit{${line.marks}}{${flat(line.text)}}`;
      }),
      ...(m.listings ?? []).map(listing),
      "  \\end{answer}",
    ]);
    const model = q.modelAnswer ? ["  \\begin{modelanswer}", indent(prose(q.modelAnswer), "    "), "  \\end{modelanswer}"] : [];
    return [`\\begin{question}{${flat(clip(q.topic, 200))}}`, ...answers, ...model, "\\end{question}"].join("\n");
  });
  return [...preamble(o), "", ...questions.flatMap((q) => [q, ""]), "\\end{document}", ""].join("\n");
}

export type LatexOptions = {
  id: DesignId;
  content: PaperContent;
  levelLabel: string;
  subjectLabel: string;
  schoolName?: string;
  what: "paper" | "markscheme";
  enlarged?: boolean;
};

export const renderLatex = (o: LatexOptions) => (o.what === "paper" ? paper(o) : scheme(o));
