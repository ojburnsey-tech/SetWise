import type { Figures } from "@/lib/figures/types";
import type { DataTable } from "@/lib/papers/types";
import type { QuestionDraft } from "./editing";

export type Items = { tables?: DataTable[]; figures?: Partial<Figures> };
export type Check = { id: string; where: string; text: string; next?: string };

type Leaf = string | number;
type Pair = [Leaf | undefined, Leaf | undefined];

const SCALE = new Set(["min", "max", "step", "join", "style", "kind", "layout", "grid", "plain", "accurate", "labelled", "dot", "values:shown", "axis", "branch", "supply", "type", "across", "up", "shape", "what", "liquid", "look", "parts", "show", "shown", "symbol", "outer", "numbers", "open", "start", "end", "top", "rise", "pictures"]);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);

function pairs(old: unknown, now: unknown, key = ""): Pair[] {
  if (same(old, now) || SCALE.has(key)) return [];
  if (Array.isArray(old) || Array.isArray(now)) {
    const [a, b] = [Array.isArray(old) ? old : [], Array.isArray(now) ? now : []];
    if (a.length === b.length) return a.flatMap((value, i) => pairs(value, b[i], key));
    let start = 0;
    while (start < Math.min(a.length, b.length) && same(a[start], b[start])) start++;
    let end = 0;
    while (end < Math.min(a.length, b.length) - start && same(a[a.length - 1 - end], b[b.length - 1 - end])) end++;
    return [...a.slice(start, a.length - end).flatMap((value) => pairs(value, undefined, key)), ...b.slice(start, b.length - end).flatMap((value) => pairs(undefined, value, key))];
  }
  if ((old && typeof old === "object") || (now && typeof now === "object")) {
    const [a, b] = [(old ?? {}) as Record<string, unknown>, (now ?? {}) as Record<string, unknown>];
    return [...new Set([...Object.keys(a), ...Object.keys(b)])].flatMap((k) => pairs(a[k], b[k], k));
  }
  const leaf = (value: unknown) => (typeof value === "string" || typeof value === "number" ? value : undefined);
  return [[leaf(old), leaf(now)]];
}

const NUMBER = /(?<![\p{L}\d.,])[−-]?\d{1,3}(?:[, ]\d{3})+(?:\.\d+)?(?![\d])|(?<![\p{L}\d.,])[−-]?\d+(?:\.\d+)?(?!\d)/gu;
const read = (text: string) => Number(text.replace(/[, ]/g, "").replace("−", "-"));
const numbers = (leaf: Leaf | undefined) => (leaf === undefined ? [] : typeof leaf === "number" ? [leaf] : [...leaf.matchAll(NUMBER)].map((m) => read(m[0])));

function write(value: number, like: string, places = (like.split(".")[1] ?? "").length) {
  const [whole, part] = String(Number(Math.abs(value).toFixed(Math.max(places, 6)))).split(".");
  const shown = places && (part?.length ?? 0) <= places ? Math.abs(value).toFixed(places) : part ? `${whole}.${part}` : whole;
  const gap = /\d([, ])\d{3}/.exec(like)?.[1] ?? (/^\D*\d{4,}/.test(like) ? "" : ",");
  const [w, p] = shown.split(".");
  return `${value < 0 ? "−" : ""}${w.length > 3 && gap ? w.replace(/\B(?=(\d{3})+$)/g, gap) : w}${p ? `.${p}` : ""}`;
}

export function work(text: string): number | undefined {
  const tokens = text.replace(/[£%\s]/g, "").replace(/(\d),(?=\d{3})/g, "$1").replace(/[−–]/g, "-").replace(/[÷]/g, "/").replace(/[×*]/g, "*").match(/\d+(?:\.\d+)?|[½¼¾]|[-+*/()]/g);
  if (!tokens || tokens.join("").length !== text.replace(/[£%\s]/g, "").replace(/(\d),(?=\d{3})/g, "$1").length) return;
  let i = 0;
  const atom = (): number => {
    const token = tokens[i++];
    if (token === "-") return -atom();
    if (token === "(") {
      const inside = sum();
      if (tokens[i++] !== ")") return NaN;
      return inside;
    }
    return { "½": 0.5, "¼": 0.25, "¾": 0.75 }[token] ?? (token && /^\d/.test(token) ? Number(token) : NaN);
  };
  const product = (): number => {
    let value = atom();
    while (i < tokens.length && !"+-)".includes(tokens[i])) {
      const sign = tokens[i];
      if (sign === "*" || sign === "/") i++;
      const next = atom();
      value = sign === "/" ? value / next : value * next;
    }
    return value;
  };
  const sum = (): number => {
    let value = product();
    while (tokens[i] === "+" || tokens[i] === "-") value = tokens[i++] === "+" ? value + product() : value - product();
    return value;
  };
  const answer = sum();
  return i === tokens.length && Number.isFinite(answer) ? answer : undefined;
}

const CONSTANTS = new Set([0, 1, 2, 100, 180, 360, 1000]);
const TREND = /\b(?:increas|decreas|ris(?:e|es|ing)\b|rose\b|fall|fell\b|grow|grew\b|drop|highest|lowest|greatest|least\b|most\b|larg(?:er|est)|small(?:er|est)|high(?:er)\b|lower\b|faster|slower|steep|constant|steady|steadily|peak|maximum|minimum|proportion|positive|negative|correlation|trend|more than|less than|same as|equal|against|compar|\bonly\b|than\b)/iu;
const RUN = /[£(+\-−–\d½¼¾][£%\d\s.,()+\-−–×*÷/½¼¾]*/gu;
const near = (a: number, b: number, places: number) => Math.abs(a - b) <= 0.5 * 10 ** -places + 1e-9;
const placesOf = (text: string) => (text.split(".")[1] ?? "").replace(/\D/g, "").length;
const lone = (text: string) => /^£?\s*[−-]?\d[\d, ]*(?:\.\d+)?\s*%?$/.test(text.trim());

type Facts = { moved: Map<number, number>; derived: Map<number, number>; unsure: Set<number>; known: Set<number>; names: [string, string][] };
type Run = { at: number; text: string };

function runsIn(text: string): Run[] {
  return [...text.matchAll(RUN)].flatMap((m) => {
    let run = m[0].replace(/[\s.,(+\-−–×*÷/£]+$/, "");
    while (run.endsWith(")") && (run.match(/\)/g)?.length ?? 0) > (run.match(/\(/g)?.length ?? 0)) run = run.slice(0, -1).trimEnd();
    return /[\d½¼¾]/.test(run) ? [{ at: m.index, text: run }] : [];
  });
}

function chainsIn(text: string) {
  const chains: Run[][] = [];
  for (const run of runsIn(text)) {
    const last = chains.at(-1)?.at(-1);
    if (last && /^[\s.,]*=\s*$/.test(text.slice(last.at + last.text.length, run.at))) chains.at(-1)!.push(run);
    else chains.push([run]);
  }
  return chains;
}

function terms(text: string) {
  const found: string[] = [];
  let depth = 0;
  let from = 0;
  for (let i = 0; i < text.length; i++) {
    if (text[i] === "(") depth++;
    if (text[i] === ")") depth--;
    if (!depth && "+-−–".includes(text[i]) && text.slice(from, i).trim()) {
      found.push(text.slice(from, i));
      from = i + 1;
    }
  }
  return [...found, text.slice(from)];
}

function swapped(text: string, facts: Facts): string | undefined {
  let lost = false;
  const next = text.replace(NUMBER, (found) => {
    const value = read(found);
    const direct = facts.moved.get(value);
    if (facts.unsure.has(value) || (value < 0 && (facts.moved.has(-value) || facts.derived.has(-value)))) lost = true;
    else if (direct !== undefined) return write(direct, found, 0);
    else if (facts.derived.has(value)) return write(facts.derived.get(value)!, found);
    else if (!facts.known.has(value) && !facts.known.has(-value)) lost = true;
    return found;
  });
  return lost ? undefined : next;
}

function aligned(old: string, was: string, now: string, facts: Facts): string | undefined {
  const [parts, before, after] = [terms(old), terms(was), terms(now)];
  if (parts.length < 2 || parts.length !== before.length || before.length !== after.length || !parts.every(lone)) return;
  let next = "";
  let from = 0;
  for (let i = 0; i < parts.length; i++) {
    const [term, value, fresh] = [read(parts[i].replace(/[£%\s]/g, "")), work(before[i]), work(after[i])];
    if (value === undefined || fresh === undefined || !near(term, value, placesOf(parts[i]))) return;
    const at = old.indexOf(parts[i], from);
    const shown = tidy(fresh, term === value, placesOf(parts[i]));
    learn(facts, term, shown);
    next += old.slice(from, at) + parts[i].replace(/\d[\d, ]*(?:\.\d+)?/, (digits) => write(shown, digits.trimEnd()) + digits.slice(digits.trimEnd().length));
    from = at + parts[i].length;
  }
  return next + old.slice(from);
}

const tidy = (value: number, exact: boolean, places: number) => Number(value.toFixed(exact ? Math.max(places, 2) : places));

function learn(facts: Facts, was: number, now: number) {
  if (facts.unsure.has(was)) return;
  const said = facts.derived.get(was);
  if (facts.known.has(was) || facts.moved.has(was) || (said !== undefined && said !== now)) {
    if (was !== now) facts.unsure.add(was);
    return;
  }
  facts.derived.set(was, now);
}

function rechain(chain: Run[], facts: Facts): string[] | undefined {
  const [first, ...rest] = chain.map((run) => run.text);
  const start = swapped(first, facts);
  if (start === undefined) return;
  if (!rest.length) return [start];
  const [was, now] = [work(first), work(start)];
  if (was === undefined || now === undefined || (was >= 0 && now < 0)) return;
  const done = [start];
  for (const [i, text] of rest.entries()) {
    const old = work(text);
    const places = placesOf(text);
    if (old === undefined || !near(old, was, lone(text) ? places : 6)) return;
    let next: string | undefined;
    if (lone(text)) {
      const shown = tidy(now, Math.abs(old - was) < 1e-9, places);
      learn(facts, old, shown);
      next = text.replace(/[−-]?\d[\d, ]*(?:\.\d+)?/, (digits) => write(shown, digits));
    } else next = aligned(text, chain[i].text, done[i], facts) ?? swapped(text, facts);
    const check = next === undefined ? undefined : work(next);
    if (next === undefined || check === undefined || !near(check, now, lone(text) ? Math.max(places, 2) : 6)) {
      if (!lone(text) || check === undefined || next === undefined || !near(check, now, places)) return;
    }
    done.push(next!);
  }
  return done;
}

const MARKS = /\[[^\]]*\]|\((?:[a-z]|[ivx]+)\)/g;
const hide = (text: string) => text.replace(MARKS, (m) => m.replace(/[\d()]/g, (c) => String.fromCharCode(0xe000 + c.charCodeAt(0))));
const unhide = (text: string) => text.replace(/[\ue000-\ue0ff]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xe000));

function rework(text: string, facts: Facts): string | undefined {
  const hidden = hide(text);
  let next = "";
  let from = 0;
  let sure = true;
  for (const chain of chainsIn(hidden)) {
    const powers = chain.some((run) => /^\)*[²³⁰¹⁴-⁹⁻^]/.test(hidden.slice(run.at + run.text.length)));
    const now = powers ? undefined : rechain(chain, facts);
    if (!now) sure = false;
    chain.forEach((run, i) => {
      next += hidden.slice(from, run.at) + (now?.[i] ?? run.text);
      from = run.at + run.text.length;
    });
  }
  if (!sure) return;
  next += hidden.slice(from);
  for (const [old, now] of facts.names) {
    const at = new RegExp(`(?<![\\p{L}\\p{N}])${old.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "gu");
    next = next.replace(at, () => now);
  }
  return unhide(next);
}

export function linesOf(draft: QuestionDraft) {
  return [
    ...(draft.stem?.trim() ? [{ id: "stem", where: "Introduction", text: draft.stem }] : []),
    ...draft.parts.flatMap((p, i) => [
      { id: `text-${i}`, where: `Question ${p.label}`.trim(), text: p.text },
      ...p.guidance.map((text, j) => ({ id: `guidance-${i}-${j}`, where: `Mark scheme ${p.label}`.trim(), text })),
      ...p.levels.map((l, j) => ({ id: `level-${i}-${j}`, where: `${l.level} ${p.label}`.trim(), text: l.descriptor })),
    ]),
    ...(draft.modelAnswer.trim() ? [{ id: "model", where: "Model answer", text: draft.modelAnswer }] : []),
  ].filter((line) => line.text.trim());
}

export function withLine(draft: QuestionDraft, id: string, text: string): QuestionDraft {
  const [kind, i, j] = id.split("-");
  if (kind === "stem") return { ...draft, stem: text };
  if (kind === "model") return { ...draft, modelAnswer: text };
  return {
    ...draft,
    parts: draft.parts.map((p, k) => {
      if (k !== Number(i)) return p;
      if (kind === "text") return { ...p, text };
      if (kind === "guidance") return { ...p, guidance: p.guidance.map((line, n) => (n === Number(j) ? text : line)) };
      return { ...p, levels: p.levels.map((l, n) => (n === Number(j) ? { ...l, descriptor: text } : l)) };
    }),
  };
}

function values(of: unknown, key = ""): number[] {
  if (SCALE.has(key)) return [];
  if (typeof of === "number" || typeof of === "string") return numbers(of);
  return of && typeof of === "object" ? Object.entries(of).flatMap(([k, value]) => values(value, Array.isArray(of) ? key : k)) : [];
}

function gaps(of: unknown, found = new Set<number>()): Set<number> {
  if (!of || typeof of !== "object") return found;
  if (Array.isArray(of) && of.length && of.every((row) => row && typeof row === "object" && !Array.isArray(row))) {
    for (const key of Object.keys(of[0] as object)) {
      const column = of.map((row) => (row as Record<string, unknown>)[key]).filter((value) => typeof value === "number");
      for (const a of column) for (const b of column) if (a > b) found.add(Number((a - b).toFixed(9)));
    }
  }
  for (const inner of Object.values(of)) gaps(inner, found);
  return found;
}

export function changesIn(old: Items, now: Items) {
  const changed = [...pairs(old.tables ?? [], now.tables ?? []), ...pairs(old.figures ?? {}, now.figures ?? {})];
  if (!changed.length) return;
  const before = new Set([...values(old.tables), ...values(old.figures)]);
  const still = new Set([...values(now.tables), ...values(now.figures)]);
  const targets = new Map<number, Set<number | undefined>>();
  const names = new Map<string, string>();
  let numeric = false;
  for (const [was, is] of changed) {
    const [a, b] = [numbers(was), numbers(is)];
    if (!same(a, b)) numeric = true;
    a.forEach((value, i) => {
      if (a.length === b.length && value === b[i]) return;
      targets.set(value, (targets.get(value) ?? new Set()).add(a.length === b.length ? b[i] : undefined));
    });
    if (typeof was === "string" && typeof is === "string" && !a.length && !b.length && was.trim().length > 1 && is.trim()) names.set(was.trim(), is.trim());
  }
  const moved = new Map([...targets].flatMap(([value, to]) => {
    const [only] = to;
    return to.size === 1 && only !== undefined && !still.has(value) && !CONSTANTS.has(value) ? [[value, only] as const] : [];
  }));
  const [oldGaps, newGaps] = [gaps(old.figures), gaps(now.figures)];
  const known = new Set([...before, ...[...oldGaps].filter((gap) => newGaps.has(gap))].filter((value) => !targets.has(value)));
  return { moved, names: [...names], numeric, known, unsure: new Set([...targets.keys()].filter((value) => !moved.has(value))) };
}

type Seen = { settled?: ReadonlySet<string>; offered?: ReadonlySet<string> };

export function answersToCheck(changes: ReturnType<typeof changesIn>, draft: QuestionDraft, original: QuestionDraft = draft, { settled = new Set(), offered = new Set() }: Seen = {}): Check[] {
  const before = new Map(linesOf(original).map((line) => [line.id, line.text]));
  if (!changes) return linesOf(draft).flatMap((line) => (offered.has(line.text) && before.has(line.id) && before.get(line.id) !== line.text ? [{ ...line, next: before.get(line.id)! }] : []));
  const given = new Set(linesOf(original).filter(({ id }) => id === "stem" || id.startsWith("text")).flatMap(({ text }) => numbers(text.replace(MARKS, ""))));
  const facts: Facts = {
    moved: new Map([...changes.moved].filter(([value]) => !given.has(value))),
    derived: new Map(),
    unsure: new Set([...changes.unsure, ...[...changes.moved.keys()].filter((value) => given.has(value))]),
    known: new Set([...changes.known, ...[...given, ...CONSTANTS].filter((value) => !changes.moved.has(value) && !changes.unsure.has(value))]),
    names: changes.names,
  };
  const plain: Facts = { ...facts, derived: new Map(), unsure: new Set(facts.unsure) };
  for (let round = 0; round < 3; round++) for (const text of before.values()) rework(text, facts);
  return linesOf(draft).flatMap((line) => {
    if (settled.has(line.text)) return [];
    const was = before.get(line.id);
    const mine = was !== undefined && (line.text === was || offered.has(line.text));
    const asks = line.id === "stem" || line.id.startsWith("text");
    const from = mine ? was : line.text;
    const use = asks ? plain : facts;
    const next = rework(from, use);
    const risky = !asks && next !== from && TREND.test(from);
    if (mine && next !== undefined && next !== line.text && !risky) return [{ ...line, next }];
    if (!changes.numeric) return [];
    if (mine && next !== undefined && !risky && (next !== from || asks || !TREND.test(from))) return [];
    const bare = numbers(from.replace(MARKS, ""));
    const uses = bare.some((value) => use.unsure.has(value) || use.moved.has(value) || (!asks && !use.known.has(value)));
    return uses || (!asks && TREND.test(from)) ? [line] : [];
  });
}
