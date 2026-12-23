import type { PaperContent } from "@/lib/papers/types";

export type Pen = "yellow" | "green" | "blue" | "pink";
export const PENS: Record<Pen, string> = { yellow: "#FFE83D", green: "#A9EF8C", blue: "#9CDCFF", pink: "#FFB4D3" };

const WORDS: [Pen, string, string[]][] = [
  ["yellow", "Give a short, exact answer. No reasons needed.", ["Name", "State", "Give", "Identify", "List", "Which", "Choose", "Select", "Tick", "Match", "Complete", "Label", "Recall", "What", "Who", "When", "Where"]],
  ["yellow", "Say exactly what the term means.", ["Define"]],
  ["green", "Say what it is like or what happens, in detail.", ["Describe", "Outline", "Summarise"]],
  ["green", "Give reasons and link them with “because” or “so”.", ["Explain", "Why", "Account", "How"]],
  ["green", "Use what you know to give a sensible idea.", ["Suggest", "Predict"]],
  ["green", "Write it out in full and check that nothing is missing.", ["Write"]],
  ["blue", "Show each step and check the unit.", ["Calculate", "Work", "Find", "Solve", "Simplify", "Expand", "Factorise", "Estimate", "Convert", "Show", "Prove", "Differentiate", "Integrate", "Determine", "Express", "Rearrange", "Increase", "Decrease", "Share", "Round"]],
  ["blue", "Be accurate, and add labels where they help.", ["Draw", "Sketch", "Plot", "Construct", "Design", "Plan"]],
  ["pink", "Say what is the same and what is different.", ["Compare", "Contrast", "Distinguish"]],
  ["pink", "Break it down and show how the parts connect.", ["Analyse", "Examine", "Interpret"]],
  ["pink", "Weigh up both sides, then reach a judgement.", ["Evaluate", "Assess", "Discuss", "Justify", "Recommend", "To", "Consider", "Argue"]],
];

const PHRASES: Record<string, string> = { work: "out", write: "down", show: "that", account: "for", how: "far", to: "what extent" };

export function penFor(word: string, marks: number): { pen: Pen; hint: string } | undefined {
  if (/^write$/i.test(word) && marks < 3) return penFor("State", marks);
  if (/^(what|which)$/i.test(word) && marks > 2) return penFor("Describe", marks);
  if (/^how far$/i.test(word)) return penFor("Assess", marks);
  const found = WORDS.find(([, , words]) => words.some((w) => w.toLowerCase() === word.toLowerCase()));
  return found && { pen: found[0], hint: found[1] };
}

export function command(ask: string, marks: number, word?: string) {
  for (const candidate of [word, /^\s*([A-Za-z]+)/.exec(ask)?.[1]]) {
    if (!candidate) continue;
    const start = new RegExp(`(^|[^\\p{L}])(${candidate.replace(/[^\p{L} ]/gu, "")})(?![\\p{L}])`, "iu").exec(ask);
    if (!start?.[2]) continue;
    const from = start.index + start[1].length;
    const more = PHRASES[start[2].toLowerCase()];
    const to = from + start[2].length + (more && ask.slice(from + start[2].length).toLowerCase().startsWith(` ${more}`) ? more.length + 1 : 0);
    const known = penFor(ask.slice(from, to), marks) ?? penFor(candidate.split(" ")[0], marks);
    if (!known) continue;
    return { before: ask.slice(0, from), word: ask.slice(from, to), after: ask.slice(to), ...known };
  }
  return undefined;
}

export function guide(c: PaperContent) {
  const found = new Map<string, { pen: Pen; words: string[] }>();
  for (const q of c.questions) {
    for (const p of q.parts) {
      const use = command(p.text, p.marks, p.commandWord);
      if (!use) continue;
      const word = use.word[0].toUpperCase() + use.word.slice(1).toLowerCase();
      const row = found.get(use.hint) ?? { pen: use.pen, words: [] };
      if (!row.words.includes(word)) row.words.push(word);
      found.set(use.hint, row);
    }
  }
  const order: Pen[] = ["yellow", "green", "blue", "pink"];
  return [...found].map(([hint, row]) => ({ hint, ...row })).sort((a, b) => order.indexOf(a.pen) - order.indexOf(b.pen));
}
