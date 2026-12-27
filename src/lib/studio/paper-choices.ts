import type { SubjectLite, UnitLite } from "@/lib/curriculum/lite";
import type { TemplateChoice } from "./template-choices";
import { outlineMarks } from "@/lib/papers/outline";
import { KIND_LABEL, mostMarks, type PaperKind, type PaperRequest } from "@/lib/papers/types";

export const PRESETS: Record<PaperKind, { marks: number; minutes: number }> = {
  quiz: { marks: 10, minutes: 10 },
  "class-test": { marks: 40, minutes: 30 },
  booklet: { marks: 60, minutes: 60 },
  mock: { marks: 80, minutes: 90 },
};

export type PaperChoices = Pick<PaperRequest, "unit" | "kind" | "topics" | "marks" | "minutes" | "includeModelAnswers" | "outline" | "sources"> & {
  subjectLevel: string;
  classId: string;
  title: string;
  focus: string;
  template: string;
};

export type Options = {
  subjects: SubjectLite[];
  classes: { id: string; name: string; subjectLevel: string; topics: string[] }[];
  templates: TemplateChoice[];
  recent: Record<string, PaperChoices>;
  repeat?: PaperChoices;
  defaultTemplate: string;
  defaultSubjectLevel: string;
  initialClass?: string;
  suggestedSubject?: string;
  suggestedTopics?: string[];
  suggestedKind?: string;
  suggestedUnit?: string;
  suggestedSteps?: boolean;
  welcome: boolean;
};

export function choicesFrom({ classId, title, templateId, request }: {
  classId: string | null; title: string; templateId: string | null; request: PaperRequest;
}): PaperChoices {
  const { subject, level, unit, kind, topics, minutes, marks, focus, includeModelAnswers, outline, sources } = request;
  const automatic = topics.slice(0,2).join(" and ") + " " + KIND_LABEL[kind].toLowerCase();
  return {
    subjectLevel: subject + ":" + level, unit, topics, minutes, marks, kind, includeModelAnswers,
    classId: classId ?? "none", template: templateId ?? "minimal", focus: focus?.slice(0,400) ?? "",
    title: title === automatic ? "" : title.slice(0,120),
    ...(outline && kind !== "mock" && outlineMarks(outline) === marks ? { outline, sources } : {}),
  };
}

export function unitsFor(subjects: SubjectLite[], subjectLevel: string) {
  const [subject, level] = subjectLevel.split(":");
  return subjects.find(s => s.id === subject)?.units.filter(u => u.level === level) ?? [];
}

export function sizeFor(kind: PaperKind, unit?: UnitLite) {
  return kind === "mock" && unit ? { marks: unit.examMarks, minutes: unit.examMinutes } : PRESETS[kind];
}

export function topicsFor(unit?: UnitLite, preferred: string[] = []) {
  const chosen = unit?.topics.filter(t => preferred.includes(t)) ?? [];
  return chosen.length ? chosen : unit?.topics.slice(0,2) ?? [];
}

export function paperChoices(p: Options, selection?: { classId: string; subjectLevel: string }) {
  const repeat = selection ? undefined : p.repeat;
  const cls = p.classes.find(c => c.id === (selection?.classId ?? repeat?.classId ?? p.initialClass)
    && (!repeat || repeat.subjectLevel === c.subjectLevel));
  const asked = !selection && !repeat && p.suggestedSubject && unitsFor(p.subjects, p.suggestedSubject).length ? p.suggestedSubject : undefined;
  const subjectLevel = cls?.subjectLevel ?? selection?.subjectLevel ?? repeat?.subjectLevel ?? asked ?? p.defaultSubjectLevel;
  const units = unitsFor(p.subjects, subjectLevel);
  const previous = repeat ?? p.recent[cls?.id ?? subjectLevel];
  const saved = previous?.subjectLevel === subjectLevel && units.some(u => u.code === previous.unit) ? previous : undefined;
  const suggestion = !selection && !repeat && p.suggestedTopics?.length ? units.find(u => u.code === p.suggestedUnit && p.suggestedTopics!.some(t => u.topics.includes(t))) : undefined;
  const unit = suggestion ?? units.find(u => u.code === saved?.unit)
    ?? units.find(u => u.topics.some(t => cls?.topics.includes(t))) ?? units[0];
  const prior = saved && !(saved.kind === "mock" && !unit?.mock) ? saved : undefined;
  const wanted = suggestion && (["quiz", "class-test", "booklet"] as const).find(k => k === p.suggestedKind);
  const kind = wanted ?? prior?.kind ?? (p.welcome ? "quiz" : "class-test");
  const size = sizeFor(kind, unit);
  const keepSize = prior && !wanted && kind !== "mock";
  const template = [saved?.template, p.defaultTemplate].find(id => p.templates.some(t => t.id === id)) ?? "minimal";
  const topics = suggestion ? suggestion.topics.filter(t => p.suggestedTopics!.includes(t)) : topicsFor(unit, saved?.topics ?? cls?.topics);
  return {
    classId: cls?.id ?? "none", subjectLevel, unit: unit?.code ?? "", topics, kind,
    marks: keepSize ? Math.max(5, Math.min(mostMarks(kind),prior.marks)) : size.marks,
    minutes: keepSize ? Math.max(5, Math.min(180,prior.minutes)) : size.minutes,
    title: suggestion ? (p.suggestedSteps && kind === "class-test" ? `${topics.slice(0, 2).join(" and ")} homework`.slice(0, 120) : "") : saved?.title ?? "", focus: suggestion ? "" : saved?.focus ?? "",
    template, preferredTemplate: template, includeModelAnswers: saved?.includeModelAnswers ?? true,
    outline: repeat && prior ? prior.outline : undefined, sources: repeat && prior ? prior.sources : undefined,
    source: repeat ? "repeat" : suggestion ? "coverage" : saved ? "recent" : "default",
  };
}
