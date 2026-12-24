import type { Level } from "@/lib/curriculum/levels";

function normalise(text: string) {
  return text.toLowerCase().replaceAll("&", "and").replace(/[-–‑]/g, " ").trim();
}

export function matchSubject(query: string, name: string, levels: Level[], board: string) {
  const words = normalise(query)
    .replace(/\b(a|as|a2)\s*levels?\b/g, (_, stage) => stage === "a" ? "alevel" : stage)
    .replace(/\bmaths\b/g, "mathematics")
    .split(/\s+/);
  const course = normalise(name);
  const initials = course.split(/\s+/).filter(word => word !== "and" && word !== "the").map(word => word[0]).join("");
  return words.every(word => {
    if (word === "alevel") return levels.some(level => level === "AS" || level === "A2");
    if (["gcse", "as", "a2"].includes(word)) return levels.some(level => level.toLowerCase() === word);
    return word === initials || course.includes(word) || board.toLowerCase().includes(word);
  });
}
