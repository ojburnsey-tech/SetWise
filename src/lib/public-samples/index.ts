import { levelsOf, type Subject } from "@/lib/curriculum";
import type { Level } from "@/lib/curriculum/levels";
import { subjectSlug } from "@/lib/subject-pages";
import { asExercises } from "./as";
import { a2Exercises } from "./a2";
import { gcseExercises } from "./gcse";

type Question = readonly [prompt: string, suggestedAnswer: string];

export type Exercise = {
  unit: string;
  topic: string;
  title: string;
  context: string;
  language?: "fr" | "de" | "es" | "ga";
  questionLanguage?: "ga";
  questions: readonly [Question, Question];
  followUp: string;
};

export type PublicSample = Exercise & {
  slug: string;
  level: Level;
  course: string;
};

export type SampleSide = "questions" | "answers";

export const exercises: Record<Level, Record<string, Exercise>> = {
  GCSE: gcseExercises,
  AS: asExercises,
  A2: a2Exercises,
};

export function samplesFor(subject: Subject): PublicSample[] {
  if (!subject.available) return [];
  return levelsOf(subject).flatMap(level => {
    if (!Object.hasOwn(exercises[level], subject.id)) return [];
    const exercise = exercises[level][subject.id];
    const unit = subject.units.find(u => u.level === level && u.code === exercise.unit);
    if (!unit?.topics.includes(exercise.topic)) return [];
    const slug = subjectSlug(subject) + (level === "GCSE" ? "" : "-" + level.toLowerCase());
    const course = [subject.board, level, subject.name].join(" ");
    return [{ ...exercise, slug, level, course }];
  });
}

export function sampleFile(sample: PublicSample, side: SampleSide) {
  return `setandmark-${sample.slug}-${side}.pdf`;
}
