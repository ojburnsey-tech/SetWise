import type { PaperKind } from "@/lib/papers/types";
import type { GeneratedQuestion, Plan } from "../schemas";
import biologyAs from "./biology-as.json";
import biologyGcse from "./biology-gcse.json";
import businessGcse from "./business-gcse.json";
import businessGcseQuiz from "./business-gcse-quiz.json";
import chemistryA2 from "./chemistry-a2.json";
import chemistryGcse from "./chemistry-gcse.json";
import digitalGcse from "./digital-gcse.json";
import digitalGcseMock from "./digital-gcse-mock.json";
import economicsA2 from "./economics-a2.json";
import economicsAs from "./economics-as.json";
import frenchGcse from "./french-gcse.json";
import geographyAs from "./geography-as.json";
import geographyGcse from "./geography-gcse.json";
import historyAs from "./history-as.json";
import historyGcse from "./history-gcse.json";
import literatureGcse from "./literature-gcse.json";
import mathsAs from "./maths-as.json";
import mathsGcse from "./maths-gcse.json";
import physicsAs from "./physics-as.json";
import physicsGcse from "./physics-gcse.json";
import ssdA2 from "./ssd-a2.json";
import ssdAs from "./ssd-as.json";

export type Sample = {
  subject: string;
  unit: string;
  kind: PaperKind;
  marks: number;
  minutes: number;
  plan: Plan;
  questions: GeneratedQuestion[];
};

export const SAMPLES = [
  biologyAs,
  biologyGcse,
  businessGcse,
  businessGcseQuiz,
  chemistryA2,
  chemistryGcse,
  digitalGcse,
  digitalGcseMock,
  economicsA2,
  economicsAs,
  frenchGcse,
  geographyAs,
  geographyGcse,
  historyAs,
  historyGcse,
  literatureGcse,
  mathsAs,
  mathsGcse,
  physicsAs,
  physicsGcse,
  ssdA2,
  ssdAs,
] as unknown as Sample[];

export function sampleFor(subject: string, unit: string) {
  return SAMPLES.find((s) => s.subject === subject && s.unit === unit);
}
