import { SUBJECTS, levelsOf, type Subject } from "@/lib/curriculum";

export function subjectSlug(subject: Subject) {
  return subject.id.replace(/^ccea-/, "");
}

export function subjectPath(subject: Subject) {
  return subject.id === "ccea-business" ? "/ccea-business" : `/subjects/${subjectSlug(subject)}`;
}

export function subjectBySlug(slug: string) {
  return SUBJECTS.find((s) => s.available && subjectSlug(s) === slug && subjectPath(s).startsWith("/subjects/"));
}

export function isGcse(subject: Subject) {
  return levelsOf(subject).includes("GCSE");
}

export function qualification(subject: Subject) {
  return `${subject.board} ${isGcse(subject) ? "GCSE" : "A level"} ${subject.name}`;
}

export function liveSubjects() {
  const live = SUBJECTS.filter((s) => s.available).sort((a, b) => a.name.localeCompare(b.name));
  return { gcse: live.filter(isGcse), aLevel: live.filter((s) => !isGcse(s)) };
}
