import { MOST_DATA } from "./limits";

const LONGEST = 1400;
export const PICTURE_TYPES = "image/jpeg,image/png,image/webp";

export type Uploaded = { data: string; width: number; height: number };

export async function readPicture(file: File): Promise<Uploaded> {
  const bitmap = await createImageBitmap(file, { imageOrientation: "from-image" }).catch(() => {
    throw new Error("That file couldn’t be opened. Use a JPEG, PNG or WebP picture.");
  });
  try {
    for (const longest of [LONGEST, 1100, 800, 560]) {
      const scale = Math.min(1, longest / Math.max(bitmap.width, bitmap.height));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bitmap.width * scale));
      canvas.height = Math.max(1, Math.round(bitmap.height * scale));
      const page = canvas.getContext("2d");
      if (!page) break;
      page.fillStyle = "#ffffff";
      page.fillRect(0, 0, canvas.width, canvas.height);
      page.imageSmoothingQuality = "high";
      page.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
      for (const quality of [0.88, 0.78, 0.66]) {
        const data = canvas.toDataURL("image/jpeg", quality);
        if (data.startsWith("data:image/jpeg") && data.length <= MOST_DATA) return { data, width: canvas.width, height: canvas.height };
      }
    }
  } finally {
    bitmap.close();
  }
  throw new Error("That picture is too detailed to add. Try a smaller one.");
}
