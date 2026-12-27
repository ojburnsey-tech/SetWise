export type Shape = { d: string; fill?: string; stroke?: string; width?: number; dash?: string };
export type Letter = { x: number; y: number; text: string; size: number; fill: string; anchor?: "start" | "middle" | "end"; heavy?: boolean };
export type Art = { width: number; height: number; shapes: Shape[]; letters?: Letter[]; image?: { data: string; x: number; y: number; width: number; height: number } };

const at = (value: number) => Number(value.toFixed(2));

export function point(cx: number, cy: number, r: number, turn: number) {
  const angle = (turn - 0.25) * Math.PI * 2;
  return [at(cx + r * Math.cos(angle)), at(cy + r * Math.sin(angle))] as const;
}

export function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const steps = Math.max(1, Math.ceil((to - from) * 8));
  const each = (to - from) / steps;
  const reach = (4 / 3) * Math.tan((each * Math.PI) / 2) * r;
  let out = "";
  for (let i = 0; i < steps; i++) {
    const [a, b] = [from + each * i, from + each * (i + 1)];
    const [[x1, y1], [x2, y2]] = [point(cx, cy, r, a), point(cx, cy, r, b)];
    const [t1, t2] = [a, b].map((turn) => turn * Math.PI * 2);
    out += ` C${at(x1 + Math.cos(t1) * reach)} ${at(y1 + Math.sin(t1) * reach)} ${at(x2 - Math.cos(t2) * reach)} ${at(y2 - Math.sin(t2) * reach)} ${x2} ${y2}`;
  }
  return out;
}

export function circle(cx: number, cy: number, r: number) {
  const [x, y] = point(cx, cy, r, 0);
  return `M${x} ${y}${arc(cx, cy, r, 0, 1)} Z`;
}

export function wedge(cx: number, cy: number, r: number, from: number, to: number) {
  if (to - from > 0.999) return circle(cx, cy, r);
  const [x, y] = point(cx, cy, r, from);
  return `M${cx} ${cy} L${x} ${y}${arc(cx, cy, r, from, to)} Z`;
}

export function artSvg(art: Art, letters: string[] = []) {
  const shapes = art.shapes.map((s) => `<path d="${s.d}" fill="${s.fill ?? "none"}"${s.stroke ? ` stroke="${s.stroke}" stroke-width="${s.width ?? 1}"${s.dash ? ` stroke-dasharray="${s.dash}"` : ""}` : ""}/>`);
  const text = letters.map((d, i) => `<path d="${d}" fill="${art.letters?.[i].fill ?? "#000000"}"/>`);
  const image = art.image ? `<image href="${art.image.data}" x="${art.image.x}" y="${art.image.y}" width="${art.image.width}" height="${art.image.height}" preserveAspectRatio="none"/>` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${art.width}" height="${art.height}" viewBox="0 0 ${art.width} ${art.height}">${image}${shapes.join("")}${text.join("")}</svg>`;
}

export type Outline = { title: string; minutes: number; questions: { marks: number; parts: number[] }[] };

export const box = (x: number, y: number, w: number, h: number) => `M${at(x)} ${at(y)} L${at(x + w)} ${at(y)} L${at(x + w)} ${at(y + h)} L${at(x)} ${at(y + h)} Z`;

export const line = (x1: number, y1: number, x2: number, y2: number) => `M${at(x1)} ${at(y1)} L${at(x2)} ${at(y2)}`;

export const curve = (x1: number, y1: number, x2: number, y2: number, x: number, y: number) => ` C${at(x1)} ${at(y1)} ${at(x2)} ${at(y2)} ${at(x)} ${at(y)}`;

export function scatter(seed: number) {
  const value = Math.sin(seed * 12.9898) * 43758.5453;
  return value - Math.floor(value);
}

export function paperTotalOf(o: Outline) {
  let total = 0;
  for (const q of o.questions) total += q.marks;
  return Math.max(1, total);
}
