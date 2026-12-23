import { box, curve, type Art, type Shape } from "../art";

const INKS = ["#7A2331", "#F3E3C3", "#23476B", "#D79A3C", "#7A2331", "#2C2A33", "#F3E3C3", "#5E8C8A"];

export function marbled(width: number, height: number, tooth: number, depth: number): Art {
  const shapes: Shape[] = [{ d: box(0, 0, width, height), fill: INKS[7] }];
  const rows = Math.ceil((height + depth * 2.4) / depth);
  for (let r = 0; r < rows; r++) {
    const top = r * depth - depth * 2.4;
    const drift = Math.sin(r * 0.7) * depth * 0.5;
    const height1 = (x: number) => Math.max(0, Math.min(height, top + drift + Math.sin(x / 61 + r * 0.24) * depth * 0.8 + Math.sin(x / 23 + r * 0.11) * depth * 0.22));
    const shift = r % 2 === 0 ? 0 : tooth * 0.18;
    let d = `M0 ${height} L0 ${height1(0).toFixed(2)}`;
    let x = -shift;
    while (x < width) {
      const from = Math.max(0, x);
      const middle = Math.min(width, x + tooth / 2);
      const to = Math.min(width, x + tooth);
      const peak = Math.min(height, height1(middle) + depth * 2.1);
      if (middle > from) d += curve(from + (middle - from) * 0.55, height1(from) + depth * 0.2, middle - (middle - from) * 0.12, peak - depth * 0.7, middle, peak);
      if (to > middle) d += curve(middle + (to - middle) * 0.12, peak - depth * 0.7, to - (to - middle) * 0.55, height1(to) + depth * 0.2, to, height1(to));
      x += tooth;
    }
    d += ` L${width} ${height} Z`;
    shapes.push({ d, fill: INKS[r % INKS.length] });
  }
  return { width, height, shapes };
}
