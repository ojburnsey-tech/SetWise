const SUPERSCRIPT = "⁰¹²³⁴⁵⁶⁷⁸⁹";
const HALVES: Record<string, number> = { "½": 1 / 2, "⅓": 1 / 3, "⅔": 2 / 3, "¼": 1 / 4, "¾": 3 / 4, "⅕": 1 / 5, "⅖": 2 / 5, "⅗": 3 / 5, "⅘": 4 / 5, "⅙": 1 / 6, "⅛": 1 / 8, "⅜": 3 / 8, "⅝": 5 / 8, "⅞": 7 / 8 };

type Printed = { value: number; slack: number };

function plain(text: string) {
  return text
    .replace(/\[\d+\]/g, " ")
    .replace(/[−–](?=\d)/g, "-")
    .replace(/(?<=\d),(?=\d{3}(?!\d))/g, "")
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+/g, (run) => "^" + [...run].map((c) => (c === "⁻" ? "-" : SUPERSCRIPT.indexOf(c))).join(""));
}

function rounding(digits: string) {
  const places = digits.split(".")[1]?.length ?? 0;
  const figures = digits.replace(/^[-0.]+|\./g, "").length;
  return figures >= 2 ? 0.5000001 * 10 ** -places : 0;
}

function read(text: string, coded: boolean): Printed[] {
  const out: Printed[] = [];
  for (const m of text.matchAll(/\d+(?:\.\d+)?/g)) out.push({ value: Number(m[0]), slack: rounding(m[0]) });
  for (const m of text.matchAll(/(\d+(?:\.\d+)?)\s*[×x*]\s*10\^(-?\d+)/g)) {
    const scale = 10 ** Number(m[2]);
    out.push({ value: Number(m[1]) * scale, slack: rounding(m[1]) * scale });
  }
  for (const m of text.matchAll(/(\d+)\s*\/\s*(\d+)/g)) if (Number(m[2])) out.push({ value: Number(m[1]) / Number(m[2]), slack: 0 });
  for (const m of text.matchAll(/(\d*)\s*([½⅓⅔¼¾⅕⅖⅗⅘⅙⅛⅜⅝⅞])/g)) out.push({ value: Number(m[1] || 0) + HALVES[m[2]], slack: 0 });
  if (coded) {
    for (const m of text.matchAll(/\b[01]{2,}(?: [01]{4})*\b/g)) out.push({ value: parseInt(m[0].replaceAll(" ", ""), 2), slack: 0 });
    for (const m of text.matchAll(/\b[0-9A-F]{1,8}\b/g)) out.push({ value: parseInt(m[0], 16), slack: 0 });
  }
  return out;
}

export function printsAnswer(text: string, answer: number, question = "") {
  const coded = /binary|\bbits?\b|\bbytes?\b|hex/i.test(question + text);
  const target = Math.abs(answer);
  const words = plain(text);
  const spaced = words.replace(/(?<=\d)[ \u00a0\u2009\u202f](?=\d{3}(?!\d))/g, "");
  return [words, spaced].flatMap((t) => read(t, coded)).some(({ value, slack }) => Math.abs(value - target) <= Math.max(slack, 1e-9 * Math.max(1, target)));
}

export function answerSections(modelAnswer: string, labels: string[]) {
  let from = 0;
  const starts = labels.map((label) => {
    const at = modelAnswer.indexOf(label, from);
    if (at >= 0) from = at + label.length;
    return at;
  });
  if (starts.some((at) => at < 0)) return null;
  return starts.map((at, i) => modelAnswer.slice(at + labels[i].length, starts[i + 1] ?? modelAnswer.length));
}
