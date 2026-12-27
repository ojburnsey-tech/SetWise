import { partTotal, questionKey, type PaperContent } from "@/lib/papers/types";

export type ResultPart = { label: string; topic: string; marks: number };
export type ResultRow = { key: string; number: number; topic: string; marks: number; parts?: ResultPart[] };
export type TopicResult = { topic: string; share: number; numbers: string[]; verdict: "again" | "nearly" | "secure" | "mixed"; topics?: string[] };
export type Averages = Record<string, string>;

export const partKey = (row: Pick<ResultRow, "key">, label: string) => `${row.key} ${label}`;

export function resultRows(content: PaperContent): ResultRow[] {
  return content.questions.map((q) => {
    const parts = q.parts.map((p) => ({ label: p.label, topic: p.topic || q.topic, marks: p.marks }));
    const topics = [...new Set(parts.map((p) => p.topic))];
    return { key: questionKey(q), number: q.number, topic: topics.join(", "), marks: partTotal(q), ...(topics.length > 1 ? { parts } : {}) };
  });
}

export function readAverage(text: string, marks: number) {
  const plain = text.trim().replace(",", ".");
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(plain)) return null;
  const value = Number(plain);
  return value <= marks ? value : null;
}

const verdictOf = (share: number) => (share < 0.5 ? "again" : share < 0.7 ? "nearly" : "secure");

export function topicResults(rows: ResultRow[], averages: Averages): TopicResult[] {
  const topics = new Map<string, { got: number; of: number; numbers: string[] }>();
  const mixed: TopicResult[] = [];
  const count = (topic: string, marks: number, got: number, name: string) => {
    const sum = topics.get(topic) ?? { got: 0, of: 0, numbers: [] };
    topics.set(topic, { got: sum.got + got, of: sum.of + marks, numbers: [...sum.numbers, name] });
  };
  for (const row of rows) {
    let split = false;
    for (const part of row.parts ?? []) {
      const got = readAverage(averages[partKey(row, part.label)] ?? "", part.marks);
      if (got === null || !part.marks) continue;
      split = true;
      count(part.topic, part.marks, got, row.number + part.label);
    }
    if (split) continue;
    const got = readAverage(averages[row.key] ?? "", row.marks);
    if (got === null || !row.marks) continue;
    if (row.parts) mixed.push({ topic: "Mixed topics", share: got / row.marks, numbers: [String(row.number)], verdict: "mixed", topics: [...new Set(row.parts.map((p) => p.topic))] });
    else count(row.topic, row.marks, got, String(row.number));
  }
  return [
    ...[...topics].map(([topic, { got, of, numbers }]): TopicResult => ({ topic, share: got / of, numbers, verdict: verdictOf(got / of) })).sort((a, b) => a.share - b.share),
    ...mixed,
  ];
}
