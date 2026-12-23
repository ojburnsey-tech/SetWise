export type DesignId = "chambers" | "datum" | "route" | "copybook" | "raffle" | "numeral" | "broadsheet" | "fanfold" | "label" | "phrasebook" | "stave" | "divider" | "bib" | "swatch" | "airmail" | "brace" | "dial" | "tally" | "highlighter" | "mosaic";

export type DesignInfo = { id: DesignId; name: string; accent: string; summary: string; suits: string };

export const DESIGNS: DesignInfo[] = [
  { id: "chambers", name: "Chambers", accent: "#17493A", summary: "Formal, with a cover page and a marking margin down the right of every page.", suits: "Mocks and extended writing" },
  { id: "datum", name: "Datum", accent: "#14568C", summary: "Laid out like a technical drawing, with squared paper for working and graphs.", suits: "Maths, sciences and technology" },
  { id: "route", name: "Route", accent: "#0058A8", summary: "Opens with a map of the paper. Each topic has its own line, with a time to finish by.", suits: "Revision booklets and mixed topics" },
  { id: "copybook", name: "Copybook", accent: "#F3B82E", summary: "An exercise book with a red margin, ruled lines and numbered lines in every passage.", suits: "English, history and languages" },
  { id: "raffle", name: "Raffle", accent: "#D4145F", summary: "Landscape tickets, two across, with each question on its own ticket.", suits: "Quizzes, starters and homework" },
  { id: "numeral", name: "Numeral", accent: "#7B1E3A", summary: "Quiet and spacious, with very large question numbers so pupils can find their place.", suits: "Any subject, from tests to mocks" },
  { id: "broadsheet", name: "Broadsheet", accent: "#141414", summary: "Sources are set in newspaper columns under a headline, with figures in a tinted box.", suits: "Economics, politics and media" },
  { id: "fanfold", name: "Fanfold", accent: "#0B6B3A", summary: "Old computer printout paper. Code sits on striped bars, and so do the numbered answer lines.", suits: "Computing and software" },
  { id: "label", name: "Label", accent: "#000000", summary: "Opens with a food label showing how much of the paper each topic is worth. Black ink only.", suits: "Food, health and sport" },
  { id: "phrasebook", name: "Phrasebook", accent: "#C73E14", summary: "Landscape, with questions in speech bubbles on the left and answers on the right.", suits: "Languages and short answers" },
  { id: "stave", name: "Stave", accent: "#2C4958", summary: "A sheet music edition. A tune on the front shows which questions are worth most, and answer lines sit on staves.", suits: "Music, drama and essays" },
  { id: "divider", name: "Divider", accent: "#0B4F5C", summary: "A folder with a numbered tab at the page edge for every question, and marks for punching holes.", suits: "Politics, law and longer papers" },
  { id: "bib", name: "Bib", accent: "#CBE600", summary: "A race number on the front, and a track under each question showing how far through the marks pupils are.", suits: "Sport, PE and timed practice" },
  { id: "swatch", name: "Swatch", accent: "#D5402B", summary: "A paint chart. Every question has its own colour, and every part has its own shade.", suits: "Art, design and technology" },
  { id: "airmail", name: "Airmail", accent: "#1B4C9C", summary: "Opens as an airmail envelope. Each question number is a stamp, and marks are ringed like a postmark.", suits: "Travel, geography and languages" },
  { id: "brace", name: "Brace", accent: "#8F6200", summary: "Formal and quiet. A curly brace gathers each answer space and points to the marks it is worth.", suits: "Any subject, from tests to mocks" },
  { id: "dial", name: "Dial", accent: "#D3101E", summary: "A clock on the front shares out the time, and a small dial beside each question shows when to start and finish it.", suits: "Any subject, for timed practice" },
  { id: "tally", name: "Tally", accent: "#CDBDF5", summary: "One circle for every mark. Pupils can see how many points to make, and you fill the circles in as you mark.", suits: "Any subject, for class tests" },
  { id: "highlighter", name: "Highlighter", accent: "#FFE83D", summary: "The word that tells pupils what to do is highlighted in every question, with a short guide to each one on the front.", suits: "Any subject, for exam technique" },
  { id: "mosaic", name: "Mosaic", accent: "#1F8A70", summary: "A wall of patterned tiles. Every question has its own tile, and questions worth more fill more of the wall.", suits: "Any subject, for booklets and tests" },
];
