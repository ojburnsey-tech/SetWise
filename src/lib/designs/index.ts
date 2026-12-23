export type DesignId = "chambers" | "datum" | "route" | "copybook" | "raffle";

export type DesignInfo = { id: DesignId; name: string; accent: string; summary: string; suits: string };

export const DESIGNS: DesignInfo[] = [
  { id: "chambers", name: "Chambers", accent: "#17493A", summary: "Formal, with a cover page and a marking margin down the right of every page.", suits: "Mocks and extended writing" },
  { id: "datum", name: "Datum", accent: "#14568C", summary: "Laid out like a technical drawing, with squared paper for working and graphs.", suits: "Maths, sciences and technology" },
  { id: "route", name: "Route", accent: "#0058A8", summary: "Opens with a map of the paper. Each topic has its own line, with a time to finish by.", suits: "Revision booklets and mixed topics" },
  { id: "copybook", name: "Copybook", accent: "#F3B82E", summary: "An exercise book with a red margin, ruled lines and numbered lines in every passage.", suits: "English, history and languages" },
  { id: "raffle", name: "Raffle", accent: "#D4145F", summary: "Landscape tickets, two across, with each question on its own ticket.", suits: "Quizzes, starters and homework" },
];
