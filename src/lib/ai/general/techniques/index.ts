import type { UnitDefinition } from "@/lib/curriculum/define";
import * as business from "./business";
import * as computing from "./computing";
import * as creative from "./creative";
import * as humanities from "./humanities";
import * as languages from "./languages";
import * as maths from "./maths";
import * as practical from "./practical";
import * as science from "./science";
import type { Technique, Tip } from "./types";

export type { Technique, Tip } from "./types";

/** How marks are won and lost in each subject, in our own words. Keyed by subject id. */
export const TECHNIQUES: Record<string, Technique> = {
  "ccea-software-systems-development": computing.SOFTWARE_SYSTEMS,
  "ccea-digital-technology": computing.DIGITAL_TECHNOLOGY,
  "ccea-gcse-digital-technology": computing.GCSE_DIGITAL_TECHNOLOGY,
  "ccea-gcse-business-studies": business.GCSE_BUSINESS,
  "ccea-gcse-business-and-communication-systems": business.BUSINESS_COMMUNICATION,
  "ccea-professional-business-services": business.PROFESSIONAL_SERVICES,
  "ccea-economics": business.ECONOMICS,
  "ccea-gcse-economics": business.GCSE_ECONOMICS,
  "ccea-biology": science.BIOLOGY,
  "ccea-chemistry": science.CHEMISTRY,
  "ccea-physics": science.PHYSICS,
  "ccea-life-and-health-sciences": science.LIFE_HEALTH,
  "ccea-environmental-technology": science.ENVIRONMENTAL_TECHNOLOGY,
  "ccea-gcse-biology": science.GCSE_BIOLOGY,
  "ccea-gcse-chemistry": science.GCSE_CHEMISTRY,
  "ccea-gcse-physics": science.GCSE_PHYSICS,
  "ccea-gcse-science-double-award": science.GCSE_DOUBLE_AWARD,
  "ccea-gcse-science-single-award": science.GCSE_SINGLE_AWARD,
  "ccea-mathematics": maths.MATHEMATICS,
  "ccea-further-mathematics": maths.FURTHER_MATHEMATICS,
  "ccea-gcse-mathematics": maths.GCSE_MATHEMATICS,
  "ccea-gcse-further-mathematics": maths.GCSE_FURTHER_MATHEMATICS,
  "ccea-gcse-statistics": maths.GCSE_STATISTICS,
  "ccea-history": humanities.HISTORY,
  "ccea-gcse-history": humanities.GCSE_HISTORY,
  "ccea-geography": humanities.GEOGRAPHY,
  "ccea-gcse-geography": humanities.GCSE_GEOGRAPHY,
  "ccea-government-and-politics": humanities.POLITICS,
  "ccea-gcse-government-and-politics": humanities.GCSE_POLITICS,
  "ccea-religious-studies": humanities.RELIGIOUS_STUDIES,
  "ccea-gcse-religious-studies": humanities.GCSE_RELIGIOUS_STUDIES,
  "ccea-gcse-learning-for-life-and-work": humanities.LIFE_AND_WORK,
  "ccea-french": languages.LANGUAGE,
  "ccea-german": languages.LANGUAGE,
  "ccea-spanish": languages.LANGUAGE,
  "ccea-irish": languages.LANGUAGE,
  "ccea-gcse-french": languages.GCSE_LANGUAGE,
  "ccea-gcse-german": languages.GCSE_LANGUAGE,
  "ccea-gcse-spanish": languages.GCSE_LANGUAGE,
  "ccea-gcse-irish": languages.GCSE_LANGUAGE,
  "ccea-gcse-gaeilge": languages.GAEILGE,
  "ccea-gcse-english-language": languages.ENGLISH_LANGUAGE,
  "ccea-english-literature": languages.ENGLISH_LITERATURE,
  "ccea-gcse-english-literature": languages.GCSE_ENGLISH_LITERATURE,
  "ccea-gcse-agriculture": practical.AGRICULTURE,
  "ccea-gcse-construction": practical.CONSTRUCTION,
  "ccea-gcse-engineering-and-manufacturing": practical.ENGINEERING,
  "ccea-gcse-motor-vehicle": practical.MOTOR_VEHICLE,
  "ccea-technology-and-design": practical.TECHNOLOGY,
  "ccea-gcse-technology-and-design": practical.GCSE_TECHNOLOGY,
  "ccea-sports-science": practical.SPORTS_SCIENCE,
  "ccea-gcse-physical-education": practical.PHYSICAL_EDUCATION,
  "ccea-health-and-social-care": practical.HEALTH_SOCIAL_CARE,
  "ccea-gcse-health-and-social-care": practical.GCSE_HEALTH_SOCIAL_CARE,
  "ccea-gcse-child-development": practical.CHILD_DEVELOPMENT,
  "ccea-nutrition-and-food-science": practical.NUTRITION,
  "ccea-gcse-food-and-nutrition": practical.FOOD,
  "ccea-gcse-hospitality": practical.HOSPITALITY,
  "ccea-gcse-leisure-travel-and-tourism": practical.LEISURE_TRAVEL,
  "ccea-art-and-design": creative.ART,
  "ccea-gcse-art-and-design": creative.GCSE_ART,
  "ccea-gcse-contemporary-crafts": creative.CRAFTS,
  "ccea-moving-image-arts": creative.MOVING_IMAGE,
  "ccea-gcse-moving-image-arts": creative.GCSE_MOVING_IMAGE,
  "ccea-music": creative.MUSIC,
  "ccea-gcse-music": creative.GCSE_MUSIC,
  "ccea-gcse-drama": creative.DRAMA,
};

const MOST = 2;

function list(value: string) {
  return value.split(",").map((s) => s.trim());
}

/** "AS 1" covers "AS 1" and "AS 1 Option 2", but not "AS 10". */
export function coversUnit(prefixes: string, code: string) {
  return list(prefixes).some((p) => code === p || code.startsWith(`${p} `));
}

export function coversMarks(sizes: string, marks: number) {
  return list(sizes).some((s) => {
    const [from, to = from] = s.split("-").map(Number);
    return marks >= from && marks <= to;
  });
}

type Part = { levels: boolean; marks: number; commandWord: string; topic: string; focus: string };

function applies(tip: Tip, unit: Pick<UnitDefinition, "code">, part: Part) {
  if (tip.units && !coversUnit(tip.units, unit.code)) return false;
  if (tip.marks && !coversMarks(tip.marks, part.marks)) return false;
  if (tip.commands && !list(tip.commands).some((c) => c.toLowerCase() === part.commandWord.toLowerCase())) return false;
  if (tip.scheme && (tip.scheme === "levels") !== part.levels) return false;
  return !tip.about || tip.about.test(`${part.topic} ${part.focus}`);
}

/**
 * The advice that fits a part most closely. What the part is about comes first, then its command word, then its size.
 * Advice that fits only the wide topic gives way once some fits the planned focus itself.
 */
export function tipsFor(subject: string, unit: Pick<UnitDefinition, "code">, part: Part) {
  const inFocus = (t: Tip) => Boolean(t.about?.test(part.focus));
  const weight = (t: Tip) => (inFocus(t) ? 4 : t.about ? 1 : 0) + (t.commands ? 2 : 0) + (t.marks ? 1 : 0);
  const fitting = (TECHNIQUES[subject]?.tips ?? []).filter((t) => applies(t, unit, part));
  const precise = fitting.some(inFocus);
  return fitting
    .filter((t) => !precise || !t.about || inFocus(t))
    .sort((a, b) => weight(b) - weight(a))
    .slice(0, MOST)
    .map((t) => t.note);
}

export function balanceFor(subject: string, unit: Pick<UnitDefinition, "code" | "level">) {
  const balance = TECHNIQUES[subject]?.balance ?? {};
  const key = Object.keys(balance).find((k) => coversUnit(k, unit.code)) ?? unit.level;
  return balance[key] ?? "";
}
