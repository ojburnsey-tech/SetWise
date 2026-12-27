import { ImageRun, Paragraph } from "docx";
import { draw, type Drawn } from "@/lib/designs/word-art";
import { drawSpaces } from "@/lib/designs/word-space";
import type { PaperContent } from "@/lib/papers/types";
import { describe, figureArt, figureTitle, figuresOf, type Figure, type HasFigures } from "./index";

const FONTS = { regular: "../DejaVuSans", heavy: "../DejaVuSans-Bold" };
const PIXELS = 96 / 72;

const drawings = new WeakMap<Figure["of"], Drawn>();

export async function drawFigures(content: PaperContent) {
  await drawSpaces(content);
  const all = [...content.caseStudies, ...content.questions].flatMap(figuresOf);
  await Promise.all(all.map(async (figure) => {
    if (!drawings.has(figure.of)) drawings.set(figure.of, await draw(figureArt(figure), FONTS));
  }));
}

export function figureBlocks(of: HasFigures, width: number, large: boolean, caption: (title: string) => Paragraph, place: { indent?: number; keepNext?: boolean } = {}): Paragraph[] {
  return figuresOf(of).flatMap((figure) => {
    const drawn = drawings.get(figure.of);
    if (!drawn) throw new Error("Draw the figures before laying out the pages");
    const scale = Math.min(large ? 1.35 : 1.05, width / drawn.width) * PIXELS;
    const title = figureTitle(figure);
    const image = new ImageRun({
      type: drawn.type,
      data: drawn.data,
      transformation: { width: Math.round(drawn.width * scale), height: Math.round(drawn.height * scale) },
      altText: { name: title || "Equation", title: title || "Equation", description: describe(figure) },
    });
    return [...(title ? [caption(title)] : []), new Paragraph({ spacing: { before: 60, after: 160 }, indent: place.indent ? { left: place.indent } : undefined, keepNext: place.keepNext, children: [image] })];
  });
}
