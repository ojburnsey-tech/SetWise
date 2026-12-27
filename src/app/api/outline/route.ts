import * as z from "zod/v4";
import { fixedOutline, outlineChoices, steppedOutline, suggestOutline } from "@/lib/ai/outline";
import { getSubject, getUnit } from "@/lib/curriculum";
import { mostMarks, type PaperRequest } from "@/lib/papers/types";
import { getSession } from "@/lib/session";

const asked = z.object({
  subject: z.string().max(100),
  unit: z.string().max(100),
  kind: z.enum(["quiz", "class-test", "booklet", "mock"]),
  marks: z.coerce.number().int().min(5).max(160),
  steps: z.literal("1").optional(),
  topics: z.array(z.string().max(250)).min(1).max(60),
});

const headers = { "cache-control": "private, no-store" };
const refuse = (status: number) => Response.json({ error: "unavailable" }, { status, headers });

export async function GET(request: Request) {
  if (!(await getSession())) return refuse(401);
  const search = new URL(request.url).searchParams;
  const parsed = asked.safeParse({ ...Object.fromEntries(search), topics: search.getAll("topics") });
  if (!parsed.success) return refuse(400);
  const { subject: id, unit: code, kind, marks, topics, steps } = parsed.data;
  const subject = getSubject(id);
  const unit = getUnit(id, code);
  if (!subject?.available || !unit || topics.some((topic) => !unit.topics.includes(topic)) || (kind === "mock" && !unit.mock)) return refuse(400);
  const req: PaperRequest = {
    board: subject.board, subject: id, level: unit.level, unit: unit.code, kind, minutes: unit.examMinutes || 60, includeModelAnswers: false,
    marks: kind === "mock" ? unit.examMarks : Math.min(marks, mostMarks(kind)),
    topics: unit.topics.filter((topic) => topics.includes(topic)),
  };
  return Response.json(kind === "mock" ? fixedOutline(req) : { outline: steps ? steppedOutline(req) : suggestOutline(req), ...outlineChoices(req) }, { headers });
}
