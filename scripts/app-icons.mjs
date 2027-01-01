import { mkdir, readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

const source = (await readFile("src/app/icon.svg", "utf8")).trim();
const background = source.match(/<rect[^>]*fill="(#[0-9a-fA-F]{6})"/)?.[1];
if (!background) throw new Error("src/app/icon.svg needs a rect with a six-digit fill as its background.");
const mark = source.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "").replace(/<rect[^>]*\/>/, "");

const tile = (size, scale) => {
  const edge = (32 - 32 * scale) / 2;
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 32 32"><rect width="32" height="32" fill="${background}"/><g transform="translate(${edge} ${edge}) scale(${scale})">${mark}</g></svg>`);
};
const splash = (width, height) => {
  const side = Math.round(Math.min(width, height) * 0.24);
  const left = Math.round((width - side) / 2);
  const top = Math.round((height - side) / 2);
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#F7F7F8"/><svg x="${left}" y="${top}" width="${side}" height="${side}" viewBox="0 0 32 32">${source.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "")}</svg></svg>`);
};
const save = async (svg, file) => writeFile(file, await sharp(svg).png({ palette: true, compressionLevel: 9 }).toBuffer());

const screens = JSON.parse(await readFile("src/lib/phone/screens.json", "utf8"));
await mkdir("public/app", { recursive: true });
await save(Buffer.from(source.replace("<svg ", '<svg width="192" height="192" ')), "public/app/icon-192.png");
await save(Buffer.from(source.replace("<svg ", '<svg width="512" height="512" ')), "public/app/icon-512.png");
await save(tile(512, 0.78), "public/app/icon-maskable-512.png");
await save(tile(180, 1), "src/app/apple-icon.png");
for (const [width, height, ratio] of screens) await save(splash(width * ratio, height * ratio), `public/app/launch-${width * ratio}x${height * ratio}.png`);
console.log(`Wrote 4 icons and ${screens.length} launch screens.`);
