import { LETTERS, followsOutline, levelFor, type AskedOutline } from "@/lib/papers/outline";
import type { PaperRequest } from "@/lib/papers/types";
import { partDetails, type Plan } from "./schemas";

const LEVELS = { easier: "easier than usual", harder: "harder than usual" };

const named = (plan: Plan) => plan.outline.map((q) => ({
  parts: q.parts.map((p) => {
    const { topic, commandWord } = partDetails(q, p);
    return { topic, command: commandWord, marks: p.marks };
  }),
}));

export function outlineIssues(req: PaperRequest, plan: Plan) {
  if (!req.outline) return [];
  return [
    ...(followsOutline(req.outline, named(plan)) ? [] : ["Follow the teacher's outline exactly: the same questions, parts, marks, commands and topics in the same order"]),
    ...(req.sources === undefined || plan.caseStudies.length === req.sources ? [] : [`Write exactly ${req.sources} sources`]),
  ];
}

export function outlineBrief(outline: AskedOutline) {
  const rows = outline.map((parts, i) => `Question ${i + 1}: ${parts.map((part, j) => `(${LETTERS[j]}) [${part.marks}] ${part.command}, topic "${part.topic}"${part.level ? `, ${LEVELS[part.level]}` : ""}`).join("; ")}`);
  return `The teacher has set every question. Use exactly this outline, in this order. Do not add, drop, merge, split or reorder anything:\n${rows.join("\n")}`;
}

export function levelBrief(req: PaperRequest, number: number, index: number, part: { topic: string; commandWord: string; marks: number }) {
  const level = levelFor(req.outline, number, index, { topic: part.topic, command: part.commandWord, marks: part.marks });
  if (!level) return "";
  return level === "easier"
    ? "The teacher wants this part easier than usual at the same marks: a familiar idea, clear signposting and fewer steps."
    : "The teacher wants this part harder than usual at the same marks: less signposting, a less familiar angle or evidence that must be combined.";
}
