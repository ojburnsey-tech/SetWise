import sharp from "sharp";
import { MOST_DATA, MOST_PICTURES } from "@/lib/figures/limits";
import type { Figures, HasFigures, Picture } from "@/lib/figures/types";
import type { PaperContent } from "@/lib/papers/types";
import { StudioError } from "./papers";

const PREFIX = "data:image/jpeg;base64,";

async function checked(picture: Picture): Promise<Picture> {
  try {
    const bytes = Buffer.from(picture.data.slice(PREFIX.length), "base64");
    const image = sharp(bytes, { limitInputPixels: 4_000_000, failOn: "warning" });
    const { format, exif, xmp, iptc, width, height, orientation, space } = await image.metadata();
    if (format !== "jpeg") throw new Error();
    if (!exif && !xmp && !iptc && !orientation && space === "srgb") {
      await image.stats();
      return { ...picture, width, height };
    }
    const { data, info } = await image.rotate().toColourspace("srgb").jpeg({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const kept = PREFIX + data.toString("base64");
    if (kept.length > MOST_DATA) throw new Error();
    return { ...picture, data: kept, width: info.width, height: info.height };
  } catch {
    throw new StudioError("One of the pictures couldn’t be read. Choose it again, or try a different one.");
  }
}

export async function checkPictures<T extends { figures?: Partial<Figures> }>(draft: T): Promise<T> {
  if (!draft.figures?.pictures?.length) return draft;
  return { ...draft, figures: { ...draft.figures, pictures: await Promise.all(draft.figures.pictures.map(checked)) } };
}

export const countPictures = (content: PaperContent) => [...content.caseStudies, ...content.questions].reduce((sum, { figures }: HasFigures) => sum + (figures?.pictures?.length ?? 0), 0);

export const TOO_MANY = `Keep to ${MOST_PICTURES} of your own pictures on one paper.`;
