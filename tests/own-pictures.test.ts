import sharp from "sharp";
import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));

import { describe as say, figureArt, figuresInWords, type Picture } from "@/lib/figures";
import { handlesOf } from "@/lib/figures/handles";
import { figureFaults } from "@/lib/figures/issues";
import { MOST_DATA } from "@/lib/figures/limits";
import { figuresSchema } from "@/lib/figures/schema";
import { draw } from "@/lib/designs/word-art";
import { changesIn } from "@/lib/studio/keep-up";
import { checkPictures } from "@/lib/studio/pictures";

const blank = (width: number, height: number) => sharp({ create: { width, height, channels: 3, background: "#6699cc" } }).jpeg();
const asData = (bytes: Buffer) => `data:image/jpeg;base64,${bytes.toString("base64")}`;
const picture = async (patch: Partial<Picture> = {}): Promise<Picture> => ({
  title: "Figure 1", shows: "A coast", credit: "", size: "medium", width: 400, height: 300, data: asData(await blank(400, 300).toBuffer()), labels: [], ...patch,
});

describe("a teacher's own pictures", () => {
  it("strips the place and camera details from a photo and turns it upright", async () => {
    const bytes = await blank(400, 300).withExif({ IFD0: { Copyright: "Someone" }, IFD3: { GPSLatitude: "54/1 0/1 0/1" } }).withMetadata({ orientation: 6 }).toBuffer();
    expect((await sharp(bytes).metadata()).exif).toBeDefined();
    const { figures } = await checkPictures({ figures: { pictures: [await picture({ data: asData(bytes) })] } });
    const kept = figures!.pictures![0];
    const about = await sharp(Buffer.from(kept.data.split(",")[1], "base64")).metadata();
    expect(about.exif).toBeUndefined();
    expect([kept.width, kept.height]).toEqual([300, 400]);
  });

  it("leaves a clean picture exactly as it was, so saving again never wears it out", async () => {
    const own = await picture({ width: 9, height: 9 });
    const { figures } = await checkPictures({ figures: { pictures: [own] } });
    expect(figures!.pictures![0]).toEqual({ ...own, width: 400, height: 300 });
  });

  it("refuses files that only claim to be pictures", async () => {
    await expect(checkPictures({ figures: { pictures: [await picture({ data: asData(Buffer.from("not a picture")) })] } })).rejects.toThrow(/couldn’t be read/);
    const png = await sharp({ create: { width: 5, height: 5, channels: 3, background: "#fff" } }).png().toBuffer();
    await expect(checkPictures({ figures: { pictures: [await picture({ data: asData(png) })] } })).rejects.toThrow(/couldn’t be read/);
  });

  it("only accepts small JPEG data, and at most three in one place", async () => {
    const own = await picture();
    const fits = (pictures: unknown[]) => figuresSchema.safeParse({ pictures }).success;
    expect(fits([own, own, own])).toBe(true);
    expect(fits([own, own, own, own])).toBe(false);
    for (const data of ["https://example.com/a.jpg", "data:image/svg+xml;base64,AAAA", `data:image/jpeg;base64,${"A".repeat(MOST_DATA)}`, 'data:image/jpeg;base64,AA"onload="x']) expect(fits([{ ...own, data }])).toBe(false);
  });

  it("keeps the picture's shape and draws its labels and credit", async () => {
    const own = await picture({ credit: "Photo: a teacher", labels: [{ text: "A", x: 0.5, y: 0.5, target: { x: 0.8, y: 0.2 } }] });
    const art = figureArt({ kind: "picture", of: own });
    expect(art.image!.width / art.image!.height).toBeCloseTo(4 / 3);
    expect(art.letters!.map((l) => l.text)).toEqual(["A", "Photo: a teacher"]);
    const drawn = await draw(art, { regular: "../DejaVuSans", heavy: "../DejaVuSans-Bold" });
    expect(drawn.type).toBe("jpg");
    const { data, info } = await sharp(drawn.data).raw().toBuffer({ resolveWithObject: true });
    const spot = (Math.round(info.height * 0.3) * info.width + Math.round(info.width * 0.2)) * info.channels;
    expect([...data.subarray(spot, spot + 3)].every((value, i) => Math.abs(value - [0x66, 0x99, 0xcc][i]) < 6)).toBe(true);
  });

  it("drags labels and the ends of their lines, and holds them on the picture", async () => {
    const own = await picture({ labels: [{ text: "A", x: 0.5, y: 0.5, target: { x: 0.8, y: 0.2 } }] });
    const [label, end] = handlesOf({ kind: "picture", of: own });
    expect((label.move!({ x: -50, y: 9999 }).of as Picture).labels[0]).toMatchObject({ x: 0, y: 1, target: { x: 0.8, y: 0.2 } });
    expect((end.nudge!(1, 1).of as Picture).labels[0].target).toEqual({ x: 0.81, y: 0.19 });
  });

  it("asks for a picture, and for words that say what it shows", async () => {
    expect(figureFaults({ kind: "picture", of: await picture({ data: "" }) }).stop).toEqual(["Choose a picture."]);
    const unsaid = figureFaults({ kind: "picture", of: await picture({ shows: "" }) });
    expect(unsaid.stop).toEqual([]);
    expect(unsaid.warn).toHaveLength(1);
  });

  it("never sends the picture itself to the writer, only its description", async () => {
    const own = await picture({ labels: [{ text: "Bann", x: 0.5, y: 0.5 }] });
    const sent = JSON.stringify(figuresInWords({ figures: { pictures: [own] } }));
    expect(sent).toContain("A coast");
    expect(sent).toContain("Bann");
    expect(sent).not.toContain("base64");
    expect(say({ kind: "picture", of: own })).toBe("Picture. A coast. Labels: Bann.");
  });

  it("doesn't ask the teacher to check answers because a picture was swapped", async () => {
    const [a, b] = [await picture(), await picture({ width: 12, height: 80 })];
    expect(JSON.stringify(changesIn({ figures: { pictures: [a] } }, { figures: { pictures: [b] } }))).toBe(JSON.stringify(changesIn({}, {})));
  });
});
