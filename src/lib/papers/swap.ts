import type { PaperContent } from "./types";

const SKIP = new Set(["topic", "commandWord", "originalText", "label", "level", "kind", "unitLabel", "language", "code", "image", "id", "calculation"]);
export const SHORTEST = 2;
export const LONGEST = 80;

function finder(find: string) {
  const words = find.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/['’]/g, "['’]").replace(/\s+/g, "\\s+");
  return new RegExp(`(?<![\\p{L}\\p{N}])${words}(?![\\p{L}\\p{N}])`, "gu");
}

function walk<T>(value: T, change: (text: string) => string): T {
  if (typeof value === "string") return (value.startsWith("data:image/") ? value : change(value)) as T;
  if (Array.isArray(value)) return value.map((item) => walk(item, change)) as T;
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, SKIP.has(key) ? item : walk(item, change)])) as T;
}

export function countUses(content: PaperContent, find: string) {
  if (find.trim().length < SHORTEST) return 0;
  const pattern = finder(find);
  let uses = 0;
  walk(content, (text) => {
    uses += text.match(pattern)?.length ?? 0;
    return text;
  });
  return uses;
}

export function swapWords(content: PaperContent, find: string, to: string): PaperContent {
  const pattern = finder(find);
  const next = walk(content, (text) => text.replace(pattern, () => to));
  return {
    ...next,
    questions: next.questions.map((q, i) => (JSON.stringify(q) === JSON.stringify(content.questions[i]) ? q : {
      ...q,
      parts: q.parts.map((part, at) => {
        const before = content.questions[i].parts[at];
        return part.text === before.text ? part : { ...part, originalText: before.originalText ?? before.text };
      }),
      markScheme: q.markScheme.map((point) => {
        const rest = { ...point };
        delete rest.calculation;
        return rest;
      }),
    })),
  };
}
