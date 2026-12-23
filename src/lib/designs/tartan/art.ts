import { box, type Art, type Outline, type Shape } from "../art";

export const THREADS = ["#1F4E3D", "#B3202A", "#1C2B4A", "#D99A2B", "#5B2A4C", "#2D6E8E"];
export const CREAM = "#F4EBD8";

type Stripe = { from: number; wide: number; ink: string };

export function sett(o: Outline, length: number, repeat: number): Stripe[] {
  let total = 0;
  for (const q of o.questions) total += q.marks;
  const count = o.questions.length;
  const pinline = Math.min(2.2, repeat / (count * 12));
  const room = repeat / 2 - pinline * count;
  const half: { wide: number; ink: string }[] = [];
  for (let i = 0; i < count; i++) {
    half.push({ wide: (room * o.questions[i].marks) / Math.max(1, total), ink: THREADS[i % THREADS.length] });
    half.push({ wide: pinline, ink: CREAM });
  }
  const out: Stripe[] = [];
  let from = 0;
  let forward = true;
  while (from < length) {
    for (let i = 0; i < half.length; i++) {
      const stripe = forward ? half[i] : half[half.length - 1 - i];
      if (from < length) out.push({ from, wide: Math.min(stripe.wide, length - from), ink: stripe.ink });
      from += stripe.wide;
    }
    forward = !forward;
  }
  return out;
}

export function tartan(o: Outline, width: number, height: number, repeat: number, thread: number): Art {
  const shapes: Shape[] = [];
  for (const s of sett(o, width, repeat)) shapes.push({ d: box(s.from, 0, s.wide + 0.2, height), fill: s.ink });
  const across = sett(o, height, repeat);
  for (const ink of [...THREADS, CREAM]) {
    let d = "";
    for (let y = 0; y < height; y += thread * 2) {
      let colour = across[0].ink;
      for (const s of across) if (y >= s.from) colour = s.ink;
      if (colour === ink) d += `${box(0, y, width, Math.min(thread, height - y))} `;
    }
    if (d !== "") shapes.push({ d, fill: ink });
  }
  return { width, height, shapes };
}
