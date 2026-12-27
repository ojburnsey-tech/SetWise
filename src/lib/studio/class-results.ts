import { partTotal, type PaperContent } from "@/lib/papers/types";

export type ResultRow = { number: number; topic: string; marks: number };
export type TopicResult = { topic: string; share: number; numbers: number[]; verdict: "again" | "nearly" | "secure" };

export const resultRows = (content: PaperContent): ResultRow[] => content.questions.map((q) => ({ number: q.number, topic: q.topic, marks: partTotal(q) }));

export function readAverage(text: string, marks: number) {
  const plain = text.trim().replace(",", ".");
  if (!/^(?:\d+\.?\d*|\.\d+)$/.test(plain)) return null;
  const value = Number(plain);
  return value <= marks ? value : null;
}

export function topicResults(rows: ResultRow[], averages: Record<number, string>): TopicResult[] {
  const topics = new Map<string, { got: number; of: number; numbers: number[] }>();
  for (const { number, topic, marks } of rows) {
    const got = readAverage(averages[number] ?? "", marks);
    if (got === null || !marks) continue;
    const sum = topics.get(topic) ?? { got: 0, of: 0, numbers: [] };
    topics.set(topic, { got: sum.got + got, of: sum.of + marks, numbers: [...sum.numbers, number] });
  }
  return [...topics].map(([topic, { got, of, numbers }]) => {
    const share = got / of;
    return { topic, share, numbers, verdict: share < 0.5 ? "again" as const : share < 0.7 ? "nearly" as const : "secure" as const };
  }).sort((a, b) => a.share - b.share);
}
