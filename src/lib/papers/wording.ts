export const BOLD = ["\u2061", "\u2062"] as const;
export const UNDERLINE = ["\u2063", "\u2064"] as const;

const MARKS = /[\u2061-\u2064]/g;

export type Run = { text: string; bold: boolean; underline: boolean };

export const plainWords = (text: string) => text.replace(MARKS, "");

export const roomWithStyle = (max: number) => Math.round(max * 1.5);

export const plainContent = <T>(content: T): T => JSON.parse(plainWords(JSON.stringify(content))) as T;

export const isStyled = (text: string) => /[\u2061-\u2064]/.test(text);

export function styledRuns(line: string): Run[] {
  const out: Run[] = [];
  let bold = false;
  let underline = false;
  let from = 0;
  const push = (to: number) => {
    if (to > from) out.push({ text: line.slice(from, to), bold, underline });
    from = to + 1;
  };
  for (let i = 0; i < line.length; i++) {
    const mark = line[i];
    if (mark < BOLD[0] || mark > UNDERLINE[1]) continue;
    push(i);
    if (mark === BOLD[0]) bold = line.indexOf(BOLD[1], i) > i;
    else if (mark === BOLD[1]) bold = false;
    else if (mark === UNDERLINE[0]) underline = line.indexOf(UNDERLINE[1], i) > i;
    else underline = false;
  }
  push(line.length);
  return out;
}

export const styledLines = (text: string) => text.split("\n").map(styledRuns);

const OPTION = /^\s*\(?([A-H])[).:]?\s+(\S.*)$/;

export function splitOptions(text: string) {
  const lines = text.split("\n").map((line) => line.trimEnd()).filter((line) => line.trim());
  let start = lines.length;
  while (start > 0 && OPTION.test(lines[start - 1])) {
    start--;
    if (OPTION.exec(lines[start])![1] === "A") break;
  }
  const options = lines.slice(start).map((line) => {
    const found = OPTION.exec(line)!;
    return { letter: found[1], text: found[2] };
  });
  const ordered = options.length >= 3 && options.every((option, i) => option.letter === "ABCDEFGH"[i]);
  return ordered && start > 0 ? { ask: lines.slice(0, start).join("\n"), options } : { ask: text, options: [] };
}

function written(runs: Run[]) {
  const merged = runs.reduce<Run[]>((out, run) => {
    const last = out.at(-1);
    if (!last || last.bold !== run.bold || last.underline !== run.underline) return [...out, { ...run }];
    last.text += run.text;
    return out;
  }, []);
  return merged.map(({ text, bold, underline }) => {
    if (!text.trim()) return text;
    const inner = underline ? UNDERLINE[0] + text + UNDERLINE[1] : text;
    return bold ? BOLD[0] + inner + BOLD[1] : inner;
  }).join("");
}

export const joinRuns = (lines: Run[][]) => lines.map(written).join("\n");

export function tidyWords(text: string) {
  if (!isStyled(text)) return text;
  const choices = new Set(splitOptions(plainWords(text)).options.map((option) => option.letter));
  const lines = styledLines(text);
  const first = lines.length - choices.size;
  return joinRuns(lines.map((runs, i) => {
    if (i < first || !runs.length) return runs;
    const lead = /^\s*\(?[A-H][).:]?\s+/.exec(runs.map((run) => run.text).join(""))?.[0].length ?? 0;
    let left = lead;
    return runs.flatMap((run) => {
      const cut = Math.min(left, run.text.length);
      left -= cut;
      return [{ text: run.text.slice(0, cut), bold: false, underline: false }, { ...run, text: run.text.slice(cut) }].filter((piece) => piece.text);
    });
  }));
}
