import { HorizontalPositionRelativeFrom, ImageRun, TextWrappingType, VerticalPositionRelativeFrom } from "docx";
import sharp from "sharp";
import { artSvg, type Art } from "./art";
import { outline } from "./measure";

const PIXELS = 96 / 72;
const EMU = 12700;

export type Drawn = { data: Buffer; width: number; height: number; type: "png" | "jpg" };

export async function draw(art: Art, fonts?: { regular: string; heavy: string }): Promise<Drawn> {
  const letters = (art.letters ?? []).map((l) => (fonts ? outline(l.text, l.heavy ? fonts.heavy : fonts.regular, l.size, l.x, l.y, l.anchor) : ""));
  const drawn = sharp(Buffer.from(artSvg(art, letters)), { density: 72 * 3.5 });
  const data = art.image ? await drawn.flatten({ background: "#FFFFFF" }).jpeg({ quality: 86 }).toBuffer() : await drawn.png({ compressionLevel: 9 }).toBuffer();
  return { data, width: art.width, height: art.height, type: art.image ? "jpg" : "png" };
}

export async function drawAll<K>(wanted: Iterable<readonly [K, Art]>) {
  return new Map(await Promise.all([...wanted].map(async ([key, art]) => [key, await draw(art)] as const)));
}

const size = (d: Drawn) => ({ width: Math.round(d.width * PIXELS), height: Math.round(d.height * PIXELS) });

export const placed = (d: Drawn) => new ImageRun({ type: d.type, data: d.data, transformation: size(d) });

export function pinned(d: Drawn, below = 0) {
  return new ImageRun({
    type: d.type,
    data: d.data,
    transformation: size(d),
    floating: {
      horizontalPosition: { relative: HorizontalPositionRelativeFrom.PAGE, offset: 0 },
      verticalPosition: { relative: VerticalPositionRelativeFrom.PAGE, offset: 0 },
      wrap: { type: TextWrappingType.TOP_AND_BOTTOM },
      margins: { bottom: below * EMU },
    },
  });
}
