const PIGMENTS = ["#1F3F94", "#D5402B", "#1E7A62", "#D99A1C", "#7A3E8E", "#2489B5", "#C23A73", "#6F7424"];

const channels = (colour: string) => [1, 3, 5].map((i) => parseInt(colour.slice(i, i + 2), 16));

export function tint(colour: string, amount: number) {
  return `#${channels(colour).map((v) => Math.round(v + (255 - v) * amount).toString(16).padStart(2, "0")).join("")}`;
}

export function inkOn(colour: string) {
  const [r, g, b] = channels(colour).map((v) => (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 0.24 ? "#1A1A1A" : "#FFFFFF";
}

export const pigment = (number: number) => PIGMENTS[(number - 1) % PIGMENTS.length];

export const strip = (number: number, parts: number) => Array.from({ length: parts }, (_, i) => tint(pigment(number), parts > 1 ? (i / (parts - 1)) * 0.68 : 0));
