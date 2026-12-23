import type { PaperContent, PaperRequest } from "@/lib/papers/types";

export type DesignSample = { levelLabel: string; subjectLabel: string; request: Pick<PaperRequest, "subject" | "level" | "unit" | "kind">; content: PaperContent };
