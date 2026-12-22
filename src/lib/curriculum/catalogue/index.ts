import type { SubjectDefinition } from "../define";
import * as humanitiesALevel from "./humanities-a-level";
import * as humanitiesGcse from "./humanities-gcse";
import * as languagesArtsALevel from "./languages-arts-a-level";
import * as languagesArtsGcse from "./languages-arts-gcse";
import * as practicalGcse from "./practical-gcse";
import * as scienceALevel from "./science-a-level";
import * as scienceGcse from "./science-gcse";
import * as stemGcse from "./stem-gcse";
import * as technicalALevel from "./technical-a-level";

const FIRST = ["ccea-software-systems-development", "ccea-gcse-business-studies"];

function rank(id: string) {
  const i = FIRST.indexOf(id);
  return i < 0 ? FIRST.length : i;
}

export const CATALOGUE: SubjectDefinition[] = [technicalALevel, humanitiesALevel, scienceALevel, languagesArtsALevel, humanitiesGcse, scienceGcse, stemGcse, practicalGcse, languagesArtsGcse]
  .flatMap((group): SubjectDefinition[] => Object.values(group))
  .sort((a, b) => rank(a.id) - rank(b.id) || a.name.localeCompare(b.name));

const BY_ID = new Map(CATALOGUE.map((s) => [s.id, s]));

export function definition(id: string) {
  return BY_ID.get(id);
}

export function unitDefinition(id: string, code: string) {
  return BY_ID.get(id)?.units.find((u) => u.code === code);
}
