export function wordsOf(q: string) {
  return q.trim().slice(0, 80).split(/\s+/).filter(Boolean).slice(0, 6);
}

const escaped = (word: string) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

export function around(text: string, words: string[], room = 110) {
  const at = words.length ? text.search(new RegExp(words.map(escaped).join("|"), "i")) : 0;
  if (text.length <= room || at < room / 2) return text.length > room ? `${text.slice(0, room).trimEnd()}…` : text;
  const from = text.indexOf(" ", Math.max(0, at - room / 3)) + 1;
  return `…${text.slice(from, from + room).trimEnd()}${from + room < text.length ? "…" : ""}`;
}

export function Match({ text, words }: { text: string; words: string[] }) {
  if (!words.length) return text;
  return text.split(new RegExp(`(${words.map(escaped).join("|")})`, "gi")).map((piece, i) => (i % 2 ? <mark key={i} className="sw-match">{piece}</mark> : piece));
}
