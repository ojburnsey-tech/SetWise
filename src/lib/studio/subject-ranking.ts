import type { SubjectOption } from "@/lib/subject-options";
import { matchSubject } from "@/lib/subject-search";

function words(value: string) {
  return value.toLowerCase().replace(/&/g, " and ").split(/[\s–‑-]+/).filter(Boolean);
}

function rank(terms: string[], option: SubjectOption) {
  const query = terms.filter(t => !words(option.board).includes(t)).join(" ");
  if (!query) return 0;
  const parts = words(option.name);
  const name = parts.join(" ");
  const initials = parts.filter(w => w !== "and" && w !== "the").map(w => w[0]).join("");
  if (name === query || initials === query) return 0;
  if (name.startsWith(query)) return 100 + name.length;
  if (parts.includes(query)) return 200 + name.length;
  if (terms.every(t => parts.some(p => p.startsWith(t)))) return 300 + name.length;
  return 400 + name.length;
}

export function rankedSubjects(options: SubjectOption[], query: string, level: string) {
  const matches = options.filter(o => (level === "all" || o.level === level) && matchSubject(query, o.name, [o.level], o.board));
  const terms = words(query.toLowerCase().replace(/\b(a|as|a2)[\s–‑-]*levels?\b/g, " ").replace(/\bmaths\b/g, "mathematics"))
    .filter(word => !["gcse","as","a2"].includes(word));
  if (!terms.length) return matches;
  return matches.map(option => ({ option, rank: rank(terms, option) })).sort((a,b) => a.rank - b.rank).map(m => m.option);
}
