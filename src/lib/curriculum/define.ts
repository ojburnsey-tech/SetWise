export type Level = "GCSE" | "AS" | "A2";
export type Style = "science" | "maths" | "essay" | "applied" | "language" | "literature" | "creative";
export type Topics = Record<string, string>;

export type UnitDefinition = {
  code: string;
  name: string;
  level: Level;
  minutes: number;
  marks: number;
  blueprint: number[][];
  topics: Topics;
  format: string;
  tasks: string;
  sources: [number, number, string];
  mock: boolean;
};

export type SubjectDefinition = {
  id: string;
  board: string;
  name: string;
  qualification: string;
  style: Style;
  objectives: string[];
  commands: string[];
  bands: Record<number, number[]>;
  /** Large parts that live papers mark point by point, whatever the command word. */
  pointMarked: number[];
  rules: string[];
  contexts: string[];
  units: UnitDefinition[];
};

type UnitExtras = { format?: string; tasks?: string; sources?: [number, number, string] };

export const NO_SOURCES: [number, number, string] = [0, 0, ""];

export function unit(code: string, name: string, level: Level, exam: [number, number], blueprint: string, topics: Topics, extra: UnitExtras = {}): UnitDefinition {
  const questions = blueprint ? blueprint.split("|").map((q) => q.split(",").map(Number)) : [];
  return {
    code,
    name,
    level,
    minutes: exam[0],
    marks: exam[1],
    blueprint: questions,
    topics,
    format: extra.format ?? "",
    tasks: extra.tasks ?? "",
    sources: extra.sources ?? NO_SOURCES,
    mock: questions.length > 0,
  };
}

function trim(topics: Topics, higher: boolean): Topics {
  return Object.fromEntries(
    Object.entries(topics).map(([name, content]) => {
      const [core, extra] = content.split("||").map((s) => s.trim());
      return [name, higher && extra ? `${core} Higher Tier also: ${extra}` : core];
    }),
  );
}

export function tiers(
  code: string,
  name: string,
  foundation: { exam: [number, number]; blueprint: string },
  higher: { exam: [number, number]; blueprint: string },
  topics: Topics,
  extra: UnitExtras = {},
): UnitDefinition[] {
  return [
    unit(`${code} Foundation`, name, "GCSE", foundation.exam, foundation.blueprint, trim(topics, false), extra),
    unit(`${code} Higher`, name, "GCSE", higher.exam, higher.blueprint, trim(topics, true), extra),
  ];
}

export function subject(s: Omit<SubjectDefinition, "board" | "commands" | "bands" | "pointMarked" | "rules" | "contexts"> & { board?: string; commands: string; bands?: string; pointMarked?: number[]; rules?: string[]; contexts?: string }): SubjectDefinition {
  const bands = Object.fromEntries(
    (s.bands ?? "")
      .split(" ")
      .filter(Boolean)
      .map((b) => {
        const tops = b.split("/").map(Number);
        return [tops[tops.length - 1], tops];
      }),
  );
  return {
    ...s,
    board: s.board ?? "CCEA",
    commands: [...new Set(s.commands.split(", "))],
    bands,
    pointMarked: s.pointMarked ?? [],
    rules: s.rules ?? [],
    contexts: s.contexts?.split(", ") ?? [],
  };
}
