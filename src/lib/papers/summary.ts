import { getSubject } from "@/lib/curriculum";
import { unitCode } from "@/lib/curriculum/levels";
import { KIND_LABEL, type PagePreview, type PaperRequest } from "./types";

const DAY = 86_400_000;

function londonDate(d: Date) {
  return Date.parse(new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/London" }).format(d));
}

export function madeOn(d: Date, now = new Date()) {
  const days = Math.round((londonDate(now) - londonDate(d)) / DAY);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  const year = d.getFullYear() === now.getFullYear() ? undefined : "numeric";
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year, timeZone: "Europe/London" });
}

export function paperHeading(r: PaperRequest) {
  return `${r.level} ${getSubject(r.subject)?.name ?? ""}, ${unitCode(r.unit)}`;
}

export function paperMeta(p: { request: PaperRequest; createdAt: Date; preview: PagePreview | null }) {
  return `${KIND_LABEL[p.request.kind]}, ${p.preview?.marks ?? p.request.marks} marks, ${madeOn(p.createdAt)}`;
}

export function paperNote(status: string) {
  return status === "ready" ? null : status === "failed" ? "Didn't finish" : "Being written";
}
