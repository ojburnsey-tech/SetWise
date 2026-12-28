import "server-only";
import path from "node:path";
import { Children, Fragment, cloneElement, isValidElement, type ReactNode } from "react";
import { Document, Font, renderToBuffer } from "@react-pdf/renderer";
import { Text } from "@/lib/export/text";
import { typesetPaper } from "@/lib/figures/typeset";
import type { PaperContent } from "@/lib/papers/types";
import { footLine } from "@/lib/papers/types";
import type { TemplateStyle } from "@/lib/templates";
import { DESIGN_PAGES } from "@/lib/designs/pages";
import { designContext } from "@/lib/designs/context";
import { registerDesignFonts } from "@/lib/designs/fonts";
import { arrange } from "./arrange";
import { measure, settle, tighten, trimmed, type LaidOut, type Paged, type Sheet } from "./settle";
import { MarkSchemePages, PaperPages, makeStyles, type Setting } from "./standard";

let registered = false;

export function registerFonts() {
  if (registered) return;
  const dir = path.join(process.cwd(), "assets", "fonts");
  const fam = (family: string, file: string) =>
    Font.register({
      family,
      fonts: [
        { src: path.join(dir, `${file}-latin-400-normal.woff`), fontWeight: "normal" },
        { src: path.join(dir, `${file}-latin-700-normal.woff`), fontWeight: "bold" },
      ],
    });
  fam("Inter", "inter");
  fam("Atkinson", "atkinson-hyperlegible");
  fam("Lora", "lora");
  for (const family of ["LiberationSans", "LiberationSerif"]) {
    Font.register({
      family,
      fonts: [
        { src: path.join(dir, `${family}-Regular.ttf`), fontWeight: "normal" },
        { src: path.join(dir, `${family}-Bold.ttf`), fontWeight: "bold" },
      ],
    });
  }
  Font.register({
    family: "Symbols",
    fonts: [
      { src: path.join(dir, "DejaVuSans.ttf"), fontWeight: "normal" },
      { src: path.join(dir, "DejaVuSans-Bold.ttf"), fontWeight: "bold" },
    ],
  });
  Font.register({ family: "Code", src: path.join(dir, "DejaVuSansMono.ttf") });
  Font.registerHyphenationCallback((w) => [w]);
  registered = true;
}

export type Branding = { schoolName?: string | null; crest?: string | null; crestOnPapers?: boolean };

export type PdfOptions = {
  content: PaperContent;
  style: TemplateStyle;
  branding?: Branding;
  levelLabel: string;
  subjectLabel: string;
  enlarged?: boolean;
  what: "paper" | "markscheme" | "both";
  footnote?: string;
};

const SWAP: [RegExp, string][] = [
  [/\u2009|\u202f/g, " "],
  [/[\u200b-\u200d\ufeff]/g, ""],
];

function clean<T>(v: T): T {
  return JSON.parse(
    JSON.stringify(v, (_, x) => (typeof x === "string" ? SWAP.reduce((acc, [re, to]) => acc.replace(re, to), x) : x)),
  ) as T;
}

function marked(node: ReactNode, foot: string): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return child;
    if (typeof child.type === "function") return marked((child.type as (props: object) => ReactNode)(child.props), foot);
    if ((child.type as unknown) === Fragment) return marked(child.props.children, foot);
    return cloneElement(child, undefined, child.props.children, <Text key="mark" fixed style={{ position: "absolute", left: 0, right: 0, bottom: 11, textAlign: "center", fontSize: 7, lineHeight: 1, color: "#4A4F58" }}>{foot}</Text>);
  });
}

export const renderPdf = async (input: PdfOptions) => (await layOut(input)).file;

export async function layOut(input: PdfOptions): Promise<Paged> {
  registerFonts();
  const o = { ...input, content: typesetPaper(clean(input.content)), branding: input.branding ? { ...input.branding, schoolName: input.branding.schoolName ? clean(input.branding.schoolName) : input.branding.schoolName } : input.branding };
  const design = o.style.design ? DESIGN_PAGES[o.style.design] : undefined;
  const wrap = (paper: ReactNode, scheme: ReactNode, look?: (layout: LaidOut) => void) => renderToBuffer(
    <Document title={o.content.title} author="Setwise" creator="Setwise" language="en-GB" onRender={(done) => look?.((done as { _INTERNAL__LAYOUT__DATA_: LaidOut })._INTERNAL__LAYOUT__DATA_)}>
      {paper}
      {scheme}
    </Document>,
  );
  const paged = async (paper: ReactNode, scheme: ReactNode = null): Promise<Paged> => {
    let sheets: Sheet[] = [];
    const file = await wrap(paper, scheme, (layout) => { sheets = measure(layout); });
    return { file, sheets };
  };
  const foot = footLine(o.footnote);
  const plan = { sources: o.content.caseStudies.length > 0, fit: Boolean(o.content.fit) };
  if (design) {
    registerDesignFonts();
    const paper = ({ tight, apart, trim }: Setting) => {
      const content = trimmed(o.content, trim);
      return marked(arrange(design.paper({ ...designContext({ ...o, content }), apart }), tight ? { ...content, fit: true } : content), foot);
    };
    const scheme = o.what === "paper" ? null : marked(design.scheme(designContext(o)), foot);
    if (o.what === "markscheme") return paged(null, scheme);
    const best = await settle((setting) => paged(paper(setting)), { ...plan, tightest: 1 });
    return scheme ? paged(paper(best.setting), scheme) : best;
  }
  registerDesignFonts();
  const paper = ({ tight, apart, trim }: Setting) => {
    const s = makeStyles(o, tight);
    const content = trimmed(o.content, trim);
    return arrange(<PaperPages o={{ ...o, content }} s={s} apart={apart} />, content, s.strong);
  };
  const scheme = ({ tight }: Setting) => <MarkSchemePages o={o} s={makeStyles(o, tight)} />;
  const marking = o.what === "paper" ? null : await tighten((setting) => paged(scheme(setting)), { tight: 0, apart: false, trim: 0 }, { tightest: 2 });
  if (marking && o.what === "markscheme") return marking;
  const best = await settle((setting) => paged(paper(setting)), { ...plan, tightest: 2 });
  return marking ? paged(paper(best.setting), scheme(marking.setting)) : best;
}
