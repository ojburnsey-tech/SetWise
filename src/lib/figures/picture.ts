import { box, line, type Shape } from "@/lib/designs/art";
import type { Handle, Spot } from "./handles";
import { INK, letter, TEXT, type Sheet } from "./plot";
import { PICTURE_WIDTHS, type Figure, type Picture } from "./types";
import { widthOf } from "./widths";

const TALLEST = 380;
const CREDIT = 7;

export function pictureFrame({ size, width, height }: Picture) {
  const wide = PICTURE_WIDTHS[size];
  const scale = Math.min(wide / width, TALLEST / height);
  return { width: width * scale, height: height * scale };
}

function wrapped(text: string, room: number, size: number) {
  const lines: string[] = [];
  for (const word of text.trim().split(/\s+/).filter(Boolean)) {
    const next = lines.length ? `${lines.at(-1)} ${word}` : word;
    if (lines.length && widthOf(next, size) <= room) lines[lines.length - 1] = next;
    else lines.push(word);
  }
  return lines;
}

const halfOf = (text: string) => widthOf(text, TEXT) * 0.56 + 4;

export function pictureSheet(picture: Picture): Sheet {
  const { width, height } = pictureFrame(picture);
  const shapes: Shape[] = [{ d: box(0, 0, width, height), stroke: "#8A8A8A", width: 0.6 }];
  const letters = [];
  for (const { target, x, y } of picture.labels) {
    if (!target) continue;
    const ends = [x * width, y * height, target.x * width, target.y * height] as const;
    shapes.push({ d: line(...ends), stroke: "#FFFFFF", width: 3.2 }, { d: line(...ends), stroke: INK, width: 1.1 });
  }
  for (const { text, x, y } of picture.labels) {
    if (!text.trim()) continue;
    const half = halfOf(text);
    shapes.push({ d: box(x * width - half, y * height - 7, half * 2, 14), fill: "#FFFFFF", stroke: INK, width: 0.8 });
    letters.push(letter(text, x * width, y * height + 3.2, { heavy: true }));
  }
  const credit = wrapped(picture.credit, width, CREDIT);
  letters.push(...credit.map((text, i) => letter(text, 0, height + 10 + i * 9, { size: CREDIT, anchor: "start" as const, fill: "#444444" })));
  return { shapes, letters, image: { data: picture.data, x: 0, y: 0, width, height } };
}

const part = (value: number) => Number(Math.min(1, Math.max(0, value)).toFixed(3));

export function pictureHandles(picture: Picture): Handle[] {
  const { width, height } = pictureFrame(picture);
  const put = (index: number, label: Partial<Picture["labels"][number]>): Figure => ({ kind: "picture", of: { ...picture, labels: picture.labels.map((old, i) => (i === index ? { ...old, ...label } : old)) } });
  const read = (to: Spot) => ({ x: part(to.x / width), y: part(to.y / height) });
  const step = (at: Spot, dx: number, dy: number) => ({ x: part(at.x + dx / 100), y: part(at.y - dy / 100) });
  return picture.labels.flatMap((l, i): Handle[] => [
    { id: `label-${i}`, x: l.x * width - halfOf(l.text) - 5, y: l.y * height, name: `Label ${l.text || i + 1}`, value: l.text, move: (to) => put(i, read({ x: to.x + halfOf(l.text) + 5, y: to.y })), nudge: (dx, dy) => put(i, step(l, dx, dy)) },
    ...(l.target ? [{ id: `target-${i}`, x: l.target.x * width, y: l.target.y * height, name: `End of the line from ${l.text || `label ${i + 1}`}`, value: "", move: (to: Spot) => put(i, { target: read(to) }), nudge: (dx: number, dy: number) => put(i, { target: step(l.target!, dx, dy) }) }] : []),
  ]);
}

export function pictureFaults({ data, shows, labels }: Picture) {
  if (!data) return { stop: ["choose a picture"], warn: [] };
  return {
    stop: labels.some((l) => !l.text.trim()) ? ["give every label some words, or remove it"] : [],
    warn: shows.trim() ? [] : ["say what the picture shows, so a pupil who can’t see it can still take part"],
  };
}

export const describePicture = ({ shows, labels }: Picture) => `Picture. ${shows.trim() || "No description"}${/[.!?]$/.test(shows.trim()) ? "" : "."}${labels.length ? ` Labels: ${labels.map((l) => l.text).join(", ")}.` : ""}`;
