export const CLASS_COLOURS = ["#8E2F2A", "#1D5C46", "#55407F", "#7A520B", "#1D4E7C", "#7A2E5C", "#28585E", "#4A5A1F"];

export const NO_CLASS_COLOUR = "#3B4660";

function start(id: string) {
  let h = 0;
  for (const ch of id) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return h % CLASS_COLOURS.length;
}

export function classColours(classes: { id: string; createdAt: Date }[]) {
  const found = new Map<string, string>();
  const order = [...classes].sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime() || a.id.localeCompare(b.id));
  let used = new Set<number>();
  for (const c of order) {
    if (used.size === CLASS_COLOURS.length) used = new Set();
    let i = start(c.id);
    while (used.has(i)) i = (i + 1) % CLASS_COLOURS.length;
    used.add(i);
    found.set(c.id, CLASS_COLOURS[i]);
  }
  return found;
}

export function mixColour(from: string, to: string, amount: number) {
  const read = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const a = read(from);
  const b = read(to);
  return `rgb(${a.map((v, i) => Math.round(v + (b[i] - v) * amount)).join(" ")})`;
}

export function shortClassName(name: string) {
  const first = name.trim().split(/\s+/)[0] ?? "";
  return /\d/.test(first) ? first : name.trim();
}
