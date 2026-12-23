import { unitsForLevel } from "@/lib/curriculum";
import type { paper, schoolClass } from "@/lib/db/app-schema";

export type HistoryPaper = Pick<typeof paper.$inferSelect, "id" | "title" | "userId" | "classId" | "createdAt" | "request" | "content" | "status">;
type Group = Pick<typeof schoolClass.$inferSelect, "id" | "userId" | "subject" | "level">;
type Observation = {
  unit: string;
  topic: string;
  marks: number;
  appearances: number;
  last?: Pick<HistoryPaper, "id" | "title" | "createdAt">;
};

export function coverage(group: Group, history: HistoryPaper[]) {
  const units = unitsForLevel(group.subject, group.level);
  const rows: Observation[] = units.flatMap(u => u.topics.map(topic => ({ unit: u.code, topic, marks: 0, appearances: 0 })));
  const index = new Map(rows.map(r => [JSON.stringify([r.unit, r.topic]),r]));
  const valid = new Set(units.map(u => u.code));
  let papers = 0;
  let untagged = 0;
  for (const p of history) {
    if (!p.content || p.status !== "ready" || p.classId !== group.id || p.userId !== group.userId ||
      p.request.subject !== group.subject || p.request.level !== group.level || !valid.has(p.request.unit)) continue;
    papers++;
    const included = new Set<Observation>();
    for (const q of p.content.questions) {
      for (const part of q.parts) {
        const row = index.get(JSON.stringify([p.request.unit, part.topic ?? q.topic]));
        if (!row || !Number.isSafeInteger(part.marks) || part.marks <= 0) {
          untagged++;
          continue;
        }
        row.marks += part.marks;
        included.add(row);
      }
    }
    for (const row of included) {
      row.appearances++;
      if (!row.last || row.last.createdAt < p.createdAt || (row.last.createdAt.getTime() === p.createdAt.getTime() && row.last.id < p.id)) {
        row.last = { id: p.id, title: p.title, createdAt: p.createdAt };
      }
    }
  }
  const tested = rows.filter(r => r.appearances).length;
  const suggestions = [...rows].sort((a,b) =>
    (a.last?.createdAt.getTime() ?? -1) - (b.last?.createdAt.getTime() ?? -1) || a.appearances - b.appearances || a.marks - b.marks,
  ).slice(0,3);
  return { papers, untagged, rows, tested, suggestions };
}
