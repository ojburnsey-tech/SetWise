import { CATALOGUE } from "./catalogue";
import { LEVELS, type Level } from "./levels";

export type Unit = {
  code: string;
  name: string;
  level: Level;
  mock: boolean;
  examMinutes: number;
  examMarks: number;
  format: string;
  topics: string[];
};

export type Subject = {
  id: string;
  board: string;
  name: string;
  available: boolean;
  units: Unit[];
};

const BUSINESS: Subject = {
  id: "ccea-business",
  board: "CCEA",
  name: "Business Studies",
  available: true,
  units: [
    {
      code: "AS 1",
      name: "Introduction to Business",
      level: "AS",
      mock: true,
      examMinutes: 90,
      examMarks: 80,
      format: "Two short unseen case studies, each with one compulsory four-part question worth 40 marks.",
      topics: [
        "Enterprise and entrepreneurship",
        "Central purpose of business activity",
        "Forms of business ownership",
        "Stakeholder groups",
        "Markets and market forces",
        "Quality management",
        "Productivity and investment",
        "Investing in people",
        "Motivation",
        "Principles of management and leadership",
      ],
    },
    {
      code: "AS 2",
      name: "Growing the Business",
      level: "AS",
      mock: true,
      examMinutes: 90,
      examMarks: 80,
      format: "Two short unseen case studies, each with one compulsory four-part question worth 40 marks.",
      topics: [
        "Spectrum of competition",
        "Market research",
        "Marketing mix",
        "Elasticity of demand",
        "Product life cycle",
        "Market planning and strategy",
        "E-business and e-commerce",
        "Sources of finance",
        "Break-even analysis",
        "Cash flow",
        "Budgeting",
        "Financial statements",
      ],
    },
    {
      code: "A2 1",
      name: "Strategic Decision Making",
      level: "A2",
      mock: true,
      examMinutes: 120,
      examMarks: 90,
      format: "One extended unseen case study with five compulsory questions.",
      topics: [
        "Business objectives",
        "Organisational culture",
        "Stakeholder objectives",
        "Communication",
        "Economies and diseconomies of scale",
        "Business strategy and planning",
        "Sources of finance",
        "Company accounts",
        "Investment appraisal",
      ],
    },
    {
      code: "A2 2",
      name: "The Competitive Business Environment",
      level: "A2",
      mock: true,
      examMinutes: 120,
      examMarks: 90,
      format: "One unseen case study with six compulsory structured data-response questions.",
      topics: [
        "Macroeconomic framework",
        "Government policies",
        "Globalisation",
        "Business ethics and organisational culture",
        "Sustainability",
        "Organisational design",
        "Monopolies, mergers, takeovers and restrictive practices",
        "Change",
      ],
    },
  ],
};

export const SUBJECTS: Subject[] = [
  BUSINESS,
  ...CATALOGUE.map((s) => ({
    id: s.id,
    board: s.board,
    name: s.name,
    available: true,
    units: s.units.map((u) => ({
      code: u.code,
      name: u.name,
      level: u.level,
      mock: u.mock,
      examMinutes: u.minutes,
      examMarks: u.marks,
      format: u.format,
      topics: Object.keys(u.topics),
    })),
  })),
];

export function levelsOf(subject: Subject) {
  return LEVELS.filter((level) => subject.units.some((u) => u.level === level));
}

export function unitLabel(u: Pick<Unit, "code" | "name">) {
  return /^A[S2] \d$/.test(u.code) ? `Assessment Unit ${u.code}: ${u.name}` : `${u.code}: ${u.name}`;
}


export function getSubject(id: string) {
  return SUBJECTS.find((s) => s.id === id);
}

export function getUnit(subjectId: string, code: string) {
  return getSubject(subjectId)?.units.find((u) => u.code === code);
}

export function unitsForLevel(subjectId: string, level: string) {
  return getSubject(subjectId)?.units.filter((u) => u.level === level) ?? [];
}

export function allTopics(subjectId: string, level: string) {
  const seen = new Set<string>();
  return unitsForLevel(subjectId, level).flatMap((u) =>
    u.topics.filter((t) => subjectId === "ccea-business" || (!seen.has(t) && seen.add(t))).map((t) => ({ unit: u.code, topic: t })),
  );
}

export function unitSlug(code: string) {
  return code.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function unitBySlug(subjectId: string, slug: string) {
  return getSubject(subjectId)?.units.find((u) => unitSlug(u.code) === slug);
}
