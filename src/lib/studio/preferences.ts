export const COMMON_PREFERENCES = ["calculation", "data table", "extended writing", "short sentences", "accessible language", "more challenging", "harder", "easier"];

const FILLER = "(?:include|including|use|using|add|make|set|want|need|have|focus on|put|give|be|do|ask|ask for|too|any|it|the|them|many|much|a|an|this|about|on|in|of|to)";
const LEAVE_OUT = `(?:no(?! (?:more|fewer|less) than)|not(?! (?:only|just))|without|avoid|avoiding|skip|exclude|excluding|except|except for|leave out|leaving out|leave|don'?t|do not|never|drop|remove|instead of|rather than)(?: ${FILLER})*`;
const CUES = new RegExp(`(?<![\\p{L}\\p{N}])(?:(?<none>${LEAVE_OUT})|(?<less>less|fewer|reduce|not (?:too )?many|not much)|(?<use>include|including|use|using|add|with|make|more|keep|want|only|just|focus on|set))(?![\\p{L}\\p{N}])`, "gu");
const AFTER = /^(?:s|es)?(?: ?-?free(?![\p{L}])| (?:is |are )?not needed| out(?![\p{L}])|s? (?:aren'?t|isn'?t) needed)/u;

const plain = (text: string) => text.normalize("NFD").replace(/\p{M}/gu, "").replace(/[’‘`]/g, "'").replace(/\s+/g, " ").toLowerCase();

function finder(term: string) {
  const escaped = plain(term).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const ending = /[^aeiou]y$/.test(escaped) ? `${escaped.slice(0, -1)}(?:y|ies)` : `${escaped}(?:s|es)?`;
  return new RegExp(`(?<![\\p{L}\\p{N}])${ending}(?![\\p{L}\\p{N}])`, "gu");
}

export function readPreference(note: string | null | undefined, known: string[]) {
  if (!note?.trim()) return [];
  const clauses = plain(note).split(/[.;,\n]|(?<![\p{L}])but(?![\p{L}])/u);
  const found = new Map<string, { at: number; value: string }>();
  const taken: [number, number, number][] = [];
  const terms = [...new Set(known)].sort((a, b) => b.length - a.length);
  for (const term of terms) {
    for (const [c, clause] of clauses.entries()) {
      for (const match of clause.matchAll(finder(term))) {
        const from = match.index;
        const to = from + match[0].length;
        if (taken.some(([n, start, end]) => n === c && from < end && to > start)) continue;
        taken.push([c, from, to]);
        const cue = [...clause.slice(0, from).matchAll(CUES)].at(-1)?.groups;
        const none = cue?.none || AFTER.test(clause.slice(to));
        found.set(term, { at: c * 1000 + from, value: (none ? "no " : cue?.less ? "less " : "") + term });
      }
    }
  }
  return [...found.values()].sort((a, b) => a.at - b.at).map((item) => item.value);
}

export const wantsCalculation = (note?: string | null) => readPreference(note, ["calculation"]).includes("calculation");
export const refusesCalculation = (note?: string | null) => readPreference(note, ["calculation"]).includes("no calculation");
