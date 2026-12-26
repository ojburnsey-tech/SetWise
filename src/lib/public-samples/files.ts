import { SUBJECTS } from "@/lib/curriculum";
import { sampleFile, samplesFor } from ".";

export const publicFiles = new Map(SUBJECTS.flatMap(samplesFor).flatMap(sample =>
  (["questions", "answers"] as const).map(side => [sampleFile(sample, side), { sample, side }] as const)
));
