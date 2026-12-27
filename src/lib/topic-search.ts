import { SUBJECTS } from "@/lib/curriculum";

export type TopicHit = { topic: string; subject: string; subjectName: string; unit: string; unitCode: string; level: string; href: string };

const startsWord = (text: string, word: string) => text.split(/[^\p{L}\d]+/u).some((part) => part.startsWith(word));

export function topicsMatching(words: string[], mine: string[], limit = 3): TopicHit[] {
  const wanted = words.map((word) => word.toLowerCase()).filter(Boolean);
  if (!wanted.length || wanted.join("").length < 3) return [];
  const found: TopicHit[] = [];
  for (const place of mine) {
    const at = place.lastIndexOf(":");
    const subject = SUBJECTS.find((s) => s.id === place.slice(0, at));
    for (const unit of subject?.units.filter((u) => u.level === place.slice(at + 1)) ?? []) {
      for (const topic of unit.topics) {
        const text = topic.toLowerCase();
        if (!wanted.every((word) => startsWord(text, word))) continue;
        if (found.some((hit) => hit.topic === topic && hit.unitCode === unit.code && hit.subject === subject!.id)) continue;
        const params = new URLSearchParams({ subject: `${subject!.id}:${unit.level}`, unit: unit.code, kind: "quiz", topic });
        found.push({ topic, subject: subject!.id, subjectName: subject!.name, unit: unit.name, unitCode: unit.code, level: unit.level, href: `/papers/new?${params}` });
      }
    }
  }
  return found.sort((a, b) => a.topic.length - b.topic.length).slice(0, limit);
}
