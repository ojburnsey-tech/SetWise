export type Unit = {
  code: string;
  name: string;
  level: "AS" | "A2";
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

export const SUBJECTS: Subject[] = [
  {
    id: "ccea-business",
    board: "CCEA",
    name: "Business Studies",
    available: true,
    units: [
      {
        code: "AS 1",
        name: "Introduction to Business",
        level: "AS",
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
  },
  { id: "ccea-economics", board: "CCEA", name: "Economics", available: false, units: [] },
  { id: "ccea-geography", board: "CCEA", name: "Geography", available: false, units: [] },
  { id: "ccea-sociology", board: "CCEA", name: "Sociology", available: false, units: [] },
];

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
  return unitsForLevel(subjectId, level).flatMap((u) => u.topics.map((t) => ({ unit: u.code, topic: t })));
}

export function unitSlug(code: string) {
  return code.toLowerCase().replace(/\s+/g, "-");
}

export function unitBySlug(subjectId: string, slug: string) {
  return getSubject(subjectId)?.units.find((u) => unitSlug(u.code) === slug);
}
