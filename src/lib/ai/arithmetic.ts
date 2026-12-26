import { tablesFor } from "@/lib/papers/types";
import type { GeneratedQuestion, Plan } from "./schemas";

export type Calculation = NonNullable<GeneratedQuestion["markScheme"][number]["calculation"]>;
type Source = Plan["caseStudies"][number];
const zero = BigInt(0);
const one = BigInt(1);
const hundred = BigInt(100);
const scale = BigInt(1000000);
const abs = (n: bigint) => n < zero ? -n : n;

function readCell(source: Source, { table, row, column }: Calculation["cells"][number]) {
  if (![table, row, column].every(n => Number.isSafeInteger(n) && n >= 0) || column === 0) return;
  const t = tablesFor(source)[table];
  const raw = t?.rows[row]?.[column]?.trim();
  if (!raw || !t.columns[column]?.trim() || !t.rows[row][0]?.trim()) return;
  const heading = [t.caption, t.columns[column], t.rows[row][0]].join(" ");
  if (/£\s*(?:['’]?0{3}|[km]\b|millions?|thousands?)|\bin (?:thousands|millions)\b/i.test(heading)) return;
  const match = raw.replaceAll("−", "-").match(/^(-?)(£?)(-?)((?:\d{1,12}|\d{1,3}(?:,\d{3}){1,3}))(?:\.(\d{1,6}))?(%?)$/);
  if (!match || (match[1] && match[3]) || (match[2] && match[6])) return;
  const text = match[4].replaceAll(",", "") + (match[5] ? "." + match[5] : "");
  const negative = Boolean(match[1] || match[3]);
  const scaled = BigInt(text.split(".")[0]) * scale + BigInt((match[5] ?? "").padEnd(6, "0"));
  return { scaled: negative ? -scaled : scaled, text: negative ? "(−" + text + ")" : text };
}

function round(n: bigint, d: bigint, places: number) {
  if (d === zero) return NaN;
  const factor = BigInt(10 ** places);
  const positive = abs(n) * factor;
  const denominator = abs(d);
  const result = positive / denominator + (positive % denominator * BigInt(2) >= denominator ? one : zero);
  if (result > BigInt(Number.MAX_SAFE_INTEGER)) return NaN;
  return Number((n < zero) === (d < zero) ? result : -result) / Number(factor);
}

export function totalsAgree(source: Source) {
  return tablesFor(source).every((t, table) => {
    const total = (s: string) => /^(?:(?:grand|overall)\s+)?totals?(?:\s*\([^)]*\))?$/i.test(s?.trim());
    const adds = (refs: Calculation["cells"], target: number) => {
      if (refs.length < 2 || target !== refs.length - 1) return false;
      const values = refs.map(ref => readCell(source, ref));
      return values.every(Boolean) && values.slice(0, -1).reduce((sum, v) => sum + v!.scaled, zero) === values[target]!.scaled;
    };
    return t.rows.every((r, row) => !total(r[0]) || t.columns.slice(1).every((_, j) =>
      adds(t.rows.map((_, i) => ({ table, column: j + 1, row: i })), row))) &&
      t.columns.every((heading, column) => !column || !total(heading) || t.rows.every((_, row) =>
        adds(t.columns.slice(1).map((_, j) => ({ table, column: j + 1, row })), column - 1)));
  });
}

function labelledInputs(source: Source, c: Calculation, text: string) {
  const tokens = (value: string) => " " + value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim() + " ";
  const question = tokens(text);
  const names = c.cells.map(({ table, row, column }) => {
    const t = tablesFor(source)[table];
    return [t.rows[row][0], t.columns[column]].join(" ").replace(/\([^)]*\)/g, "").trim();
  });
  for (const table of new Set(c.cells.map(ref => ref.table))) {
    const t = tablesFor(source)[table];
    const rows = new Set(c.cells.filter(ref => ref.table === table).map(ref => ref.row));
    if (rows.size === 1 && t.rows.length > 1) {
      const row = t.rows[[...rows][0]];
      if (!question.includes(tokens(row[0]))) return false;
    }
  }
  if (/\bnet cash flow\b/i.test(text)) {
    return c.formula === "difference" && c.unit === "£" &&
      /\b(?:in|inflows?|receipts?|received|income)\b/i.test(names[0]) &&
      /\b(?:out|outflows?|payments?|paid|expenditure)\b/i.test(names[1]);
  }
  if (c.formula === "breakEven") {
    return /\bfixed\b/i.test(names[0]) && /\bprice\b/i.test(names[1]) && /\bvariable\b/i.test(names[2]) &&
      !["£", "%"].includes(c.unit) && question.includes(tokens(c.unit));
  }
  if (c.formula === "netPresentValue") {
    return c.unit === "£" && /\b(?:cost|investment|outlay)\b/i.test(names[0]) &&
      names.slice(1).every((name, i) => i % 2 ? /\bfactor\b/i.test(name) : /\b(?:cash|flow|inflow)\b/i.test(name));
  }
  return true;
}

export function compute(source: Source, c: Calculation) {
  if (!Number.isInteger(c.decimals) || c.decimals < 0 || c.decimals > 3 || !c.unit.trim() || c.cells.length > 41) return;
  if (new Set(c.cells.map(r => [r.table, r.row, r.column].join("/"))).size !== c.cells.length) return;
  const values: bigint[] = [];
  const terms: string[] = [];
  for (const ref of c.cells) {
    const cell = readCell(source, ref);
    if (!cell) return;
    values.push(cell.scaled);
    terms.push(cell.text);
  }
  const [a, b, d] = values;
  const [x, y, z] = terms;
  const result = (n: bigint, denominator: bigint, working: string) => {
    const answer = round(n, denominator, c.decimals);
    return Number.isFinite(answer) ? { answer, working } : undefined;
  };
  if (c.formula === "netPresentValue") {
    if (values.length < 3 || values.length % 2 === 0 || a <= zero) return;
    let total = -a * scale;
    const pieces: string[] = [];
    for (let i = 1; i < values.length; i += 2) {
      if (values[i+1] <= zero || values[i+1] > scale) return;
      total += values[i] * values[i+1];
      pieces.push(`(${terms[i]} × ${terms[i+1]})`);
    }
    return result(total, scale * scale, pieces.join(" + ") + " − " + x);
  }
  if (c.formula === "breakEven") {
    if (values.length !== 3 || a <= zero || d < zero || b <= d || a % (b - d) !== zero || c.decimals !== 0) return;
    return result(a, b-d, `${x} ÷ (${y} − ${z})`);
  }
  if (values.length !== 2) return;
  switch (c.formula) {
    case "difference": return result(a-b, scale, `${x} − ${y}`);
    case "sum": return result(a+b, scale, `${x} + ${y}`);
    case "product": return result(a*b, scale*scale, `${x} × ${y}`);
    case "ratio": return result(a, b, `${x} ÷ ${y}`);
    case "percentage": return result(hundred*a, b, `${x} ÷ ${y} × 100`);
    case "change": return result(hundred*(b-a), a, `(${y} − ${x}) ÷ ${x} × 100`);
    case "margin": return result(hundred*(a-b), a, `(${x} − ${y}) ÷ ${x} × 100`);
  }
}

export function recompute(source: Source, c: Calculation) {
  return compute(source, c)?.answer ?? NaN;
}

function display(answer: number, c: Calculation) {
  const n = Math.abs(answer).toFixed(c.decimals);
  const unit = c.unit.trim();
  return (answer < 0 ? "−" : "") + (unit === "£" ? "£" + n : n + (unit === "%" ? "%" : " " + unit));
}

function hasAnswer(text: string, answer: number, c: Calculation) {
  const bare = text.replace(/\[\d+\]/g, "").replace(/(?<=\d),(?=\d{3}\b)/g, "").replaceAll("−", "-").trim().replace(/[.!]$/, "").replace(/,? (?:correct )?to (?:(?:one|two|three) decimal places?|the nearest whole \w+)$/i, "");
  const expected = display(answer, c).replaceAll("−", "-");
  if (!bare.endsWith(expected)) return false;
  const prefix = bare.slice(0, -expected.length);
  return (!prefix || /[\s:=]$/.test(prefix)) && !/[\d£%×÷=]/.test(prefix);
}

export function calculationFault(source: Source, c: Calculation, text: string, guidance: string[], answer?: string) {
  const n = recompute(source, c);
  if (!Number.isFinite(n)) return "the cells must be separate numbers that suit the formula";
  if (n !== c.answer) return "the answer does not follow from the chosen cells and rounding";
  if (!/^(?:£|%|[a-zA-Z]+(?: [a-zA-Z]+){0,2})$/.test(c.unit)) return "use £, % or a short plain unit";
  if (["percentage", "change", "margin"].includes(c.formula) !== (c.unit === "%")) return "use % only with percentage, change or margin";
  if (/\b(?:pounds?|sterling|net present value)\b/i.test(text) && c.unit !== "£") return "the question asks for pounds";
  if (/\b(?:percentage|per cent)\b/i.test(text) && c.unit !== "%") return "the question asks for a percentage";
  if (/\bbreak[- ]?even\b/i.test(text) && c.formula !== "breakEven") return "use the breakEven formula";
  if (/\b(?:net present value|NPV)\b/i.test(text) && c.formula !== "netPresentValue") return "use the netPresentValue formula";
  if (/\bpercentage (?:change|growth|increase|decrease)\b/i.test(text) && c.formula !== "change") return "use the change formula";
  if (!labelledInputs(source, c, text)) return "name the table row in the question and put the cells in the order the formula needs";
  const places = ["whole", "one decimal", "two decimal", "three decimal"].findIndex(term => text.toLowerCase().includes(term));
  if (places < 0 || places !== c.decimals) return "the question must state the same rounding, such as one decimal place";
  if (!hasAnswer(guidance.join(" "), n, c)) return `the guidance must end with ${display(n, c)} and no other digits`;
  if (answer !== undefined && !hasAnswer(answer, n, c)) return `that model answer part must end with ${display(n, c)} and no other digits`;
  return null;
}

export function workedAnswer(source: Source, c: Calculation) {
  const result = compute(source, c);
  if (!result || result.answer !== c.answer) throw new Error("Invalid calculation");
  return result.working + " = " + display(result.answer, c);
}
