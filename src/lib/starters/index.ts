import { SUBJECTS, type Subject } from "@/lib/curriculum";
import { qualification } from "@/lib/subject-pages";
import { sets } from "./sets";

export type RetrievalItem = readonly [question: string, answer: string];
export type StarterContent = {
  title: string;
  teacher: string;
  items: readonly RetrievalItem[];
};
export type Starter = StarterContent & {
  key: string;
  course: string;
  level: string;
  minutes: 10;
};

export function starterFor(key: string, subjects: Subject[] = SUBJECTS): Starter | null {
  const [id, level, ...extra] = key.split(":");
  if (extra.length || !id || !level || !Object.hasOwn(sets, key)) return null;
  const subject = subjects.find(s => s.available && s.id === id && s.units.some(u => u.level === level));
  if (!subject) return null;
  const course = qualification(subject) + (level === "GCSE" ? "" : " · " + level);
  return { ...sets[key], key, course, level, minutes: 10 };
}

export function starterOptions(subjects: Subject[] = SUBJECTS) {
  return subjects.filter(s => s.available).flatMap(s => Array.from(new Set(s.units.map(u => u.level))).flatMap(level => {
    const value = s.id + ":" + level;
    if (!Object.hasOwn(sets, value)) return [];
    return [{ value, label: s.name + " · " + level }];
  })).sort((a,b) => a.label.localeCompare(b.label,"en-GB"));
}

export function orderFor(code = "01234") {
  if (code.length !== 5 || !/^[0-5]+$/.test(code) || new Set(code).size !== 5) return null;
  return Array.from(code, Number);
}

export function selectQuestions(set: Starter, order: number[]) {
  return order.map(index => set.items[index]);
}

export function replaceQuestion(order: number[], index: number) {
  const spare = [0,1,2,3,4,5].find(i => !order.includes(i));
  if (spare === undefined || !(index in order)) throw new Error("Choose a question in this set.");
  return order.map((n, i) => i === index ? spare : n);
}
