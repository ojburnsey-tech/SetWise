export type AoSplit = { ao1: number; ao2: number; ao3: number; ao4: number };

export type Tariff = {
  marks: number;
  command: string;
  pattern: string;
  /** How marks are won and lost at this size. Used when the question and scheme are written. */
  credit?: string;
  ao?: AoSplit;
};

export type BlueprintQuestion = { caseStudy: number; parts: number[] };

export type UnitProfile = {
  tariffs: Tariff[];
  blueprint: BlueprintQuestion[];
  variation: string;
  caseStudies: string;
  mockCaseWords: string;
  figures: string;
  content: Record<string, string>;
};

export type ExamProfile = {
  qualification: string;
  difficulty: Record<string, string>;
  names: string[];
  preferences: string[];
  calculationRules: string;
  communication: Record<string, number[]>;
  commandWords: { word: string; use: string }[];
  objectives: string[];
  subjectRules: string[];
  bands: Record<number, number[]>;
  units: Record<string, UnitProfile>;
};
