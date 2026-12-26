import { copyFileSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { DESIGNS, type DesignId } from "./index";
import { renderLatex, type LatexOptions } from "./latex";

const SOURCE = "assets/latex";
const FALLBACKS = ["DejaVu-LICENSE.txt", "DejaVuSans.ttf", "DejaVuSans-Bold.ttf", "DejaVuSansMono.ttf"];

const DRAWING = ["setandmark-art.lua", "setandmark-draw.lua"];

function drawn(id: DesignId) {
  return readFileSync(join(SOURCE, `setandmark-${id}.sty`), "utf8").includes("setandmark-draw");
}

function readme(id: DesignId) {
  const { name, summary } = DESIGNS.find((d) => d.id === id)!;
  return `# ${name} in LaTeX

${summary}

SetAndMark makes its own PDF and Word files without LaTeX. This folder is a separate version of the same design, so you can edit a paper by hand and print it outside the app. It matches the app's pages closely, but lines and pages can break in slightly different places.

## Make the PDF

- **Overleaf:** upload this whole folder as a zip, open Menu and set the compiler to LuaLaTeX, then choose \`paper.tex\` as the main document.
- **Your own computer:** install TeX Live 2023 or later, or MiKTeX, then run \`latexmk\` in this folder. It makes all three PDFs.

It has to be LuaLaTeX. The design uses its own fonts, and the class adds up the marks as it runs. If you compile by hand, run it three times so the totals and page numbers settle.

## The files

| File | What it is |
| --- | --- |
| \`paper.tex\` | The pupil paper. Edit this one. |
| \`paper-large-print.tex\` | The same paper at 140%. |
| \`mark-scheme.tex\` | The mark scheme. |
| \`setandmark.cls\` | The commands every design shares. |
| \`setandmark-${id}.sty\` | How ${name} looks: colours, sizes and layout. |
| \`setandmark.lua\` | Adds up marks and reads code listings. |
${drawn(id) ? "| \`setandmark-art.lua\`, \`setandmark-draw.lua\` | Draw the artwork from the paper's title, questions and marks. |\n" : ""}| \`latexmkrc\` | Tells latexmk to use LuaLaTeX. |
| \`fonts/\` | The fonts and their licences. |

## Write a question

\`\`\`latex
\\begin{question}{Topic name}
  \\begin{stem}
    Shared information for every part.
    \\tablecaption{Results}
    \\begin{datatable}{colspec={X[2,l]X[1,r]}}
      Item & Total \\\\
      First & 12 \\\\
    \\end{datatable}
  \\end{stem}
  \\begin{part}[marks=3, lines=6]
    Explain one reason for the result.
  \\end{part}
  \\begin{part}[marks=1]
    Which answer is right?
    \\begin{choices}
      \\choice{The first}
      \\choice{The second}
    \\end{choices}
  \\end{part}
\\end{question}
\`\`\`

Parts are lettered for you, and question and paper totals add themselves up. Add \`working\` to a part that needs working space, or \`drawing\` to one that needs a drawing. Designs with squared paper or a drawing box use these.

Other blocks are \`source\` with \`\\passage{...}\` for reading, and \`listing\` for code. In the mark scheme use \`answer\` with \`\\credit{1}{...}\`, \`\\guide{...}\`, \`\\deny{...}\` and \`\\level{Level 3}{8-10}{...}\`, then \`modelanswer\`.

Your school goes in \`\\setpaper\` as \`school={...}\`. For a crest, put the picture in this folder and add \`crest={crest.png}\`.
`;
}

export function writeLatex(folder: string, options: Omit<LatexOptions, "what" | "enlarged">, fonts: string[]) {
  const { id } = options;
  mkdirSync(join(folder, "fonts"), { recursive: true });
  for (const file of ["setandmark.cls", "setandmark.lua", `setandmark-${id}.sty`, ...(drawn(id) ? DRAWING : [])]) copyFileSync(join(SOURCE, file), join(folder, file));
  for (const file of readdirSync("assets/fonts/designs").filter((f) => fonts.some((family) => f.startsWith(`${family}-`)))) copyFileSync(join("assets/fonts/designs", file), join(folder, "fonts", file));
  for (const file of FALLBACKS) copyFileSync(join("assets/fonts", file), join(folder, "fonts", file));
  writeFileSync(join(folder, "paper.tex"), renderLatex({ ...options, what: "paper" }));
  writeFileSync(join(folder, "paper-large-print.tex"), renderLatex({ ...options, what: "paper", enlarged: true }));
  writeFileSync(join(folder, "mark-scheme.tex"), renderLatex({ ...options, what: "markscheme" }));
  writeFileSync(join(folder, "latexmkrc"), "$pdf_mode = 4;\n@default_files = ('paper.tex', 'paper-large-print.tex', 'mark-scheme.tex');\n");
  writeFileSync(join(folder, "README.md"), readme(id));
}
