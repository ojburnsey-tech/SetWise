import { plainWords } from "@/lib/papers/wording";
import type { Snapshot } from "@/lib/studio/types";
import type { PaperContent, PaperRequest } from "@/lib/papers/types";

export const ROLES = ["Teacher", "Head of department", "Senior leader", "Trainee teacher", "Tutor", "Other school staff"] as const;
export const AREAS = ["Belfast", "County Antrim", "County Armagh", "County Down", "County Fermanagh", "County Londonderry", "County Tyrone", "Elsewhere in the UK"] as const;
export const REASONS = [
  "Abusive, threatening or hateful",
  "Sexual, or could put a child at risk",
  "Encourages self-harm or violence",
  "Pretending to be someone else",
  "Probably a pupil",
  "Spam or a scam",
  "Copied from an exam paper or someone else's work",
  "Includes a pupil's details",
  "Something else",
] as const;

export const LIMITS = { requestsPerDay: 10, waiting: 20, links: 10, linkDays: 14, cooldownDays: 90, cancelDays: 7, recipients: 30, sendsPerDay: 20, lists: 20, reportsPerHour: 10, pauseReporters: 3, pauseDays: 30 };

export type SharedPayload =
  | { kind: "paper"; content: PaperContent; request: PaperRequest; variant: string; demo: boolean }
  | { kind: "question"; snapshot: Snapshot };

export type Card = { id: string; name: string; school: string | null; role: string | null; area: string | null; subjects: string[] };
export type Evidence = { profile: Omit<Card, "id"> | null; title?: string; payload?: SharedPayload };
export type NetworkState = { error?: string; message?: string; link?: string } | undefined;

const CONTACT = /https?:|www\.|\S@\S|\b[\p{L}\d-]+\.(?:com|net|org|uk|ie|io|co|me|info|app|dev|ly|gg|tv|xyz|site|online|link|shop)\b|(?:\d[\s().-]*){7,}/iu;
const ADDRESS = /(?:https?:\/\/|www\.)\S+|\b[\p{L}\d-]+(?:\.[\p{L}\d-]+)*\.(?:com|net|org|uk|ie|io|co|me|info|app|dev|ly|gg|tv|xyz|site|online|link|shop)\b/giu;

export function plainText(value: string) {
  return !CONTACT.test(value);
}

function addresses(value: string) {
  return new Set((plainWords(value).match(ADDRESS) ?? []).map(found => found.toLowerCase().replace(/[^\p{L}\d/]+$/u, "")));
}

const UNSEEN = new Set(["originalText", "topic", "commandWord", "image", "sharedFrom", "language"]);
const HARMLESS = /^(?:(?:java|javax|system)\.(?:io|net)|(?:asp|ado|vb)\.net|(?:[\w-]+\.)*example\.(?:com|org|net))$/;
const LINK = /^(?:https?:|www\.)/;

function addressesIn(value: unknown, found = new Set<string>(), key = ""): Set<string> {
  if (typeof value === "string") {
    for (const address of addresses(value)) if (!HARMLESS.test(address) && (key !== "code" || LINK.test(address))) found.add(address);
  } else if (Array.isArray(value)) {
    for (const item of value) addressesIn(item, found, key);
  } else if (value && typeof value === "object") {
    for (const [name, item] of Object.entries(value)) if (!UNSEEN.has(name)) addressesIn(item, found, name);
  }
  return found;
}

export function addedAddress(title: string, content: Partial<PaperContent>, written?: PaperContent | null) {
  const known = addressesIn(written);
  for (const q of content.questions ?? []) for (const part of q.parts) addressesIn(part.originalText ?? part.text, known);
  return [...addressesIn([title])].length > 0 || [...addressesIn({ ...content, title: "" })].some(address => !known.has(address));
}

export function pairOf(a: string, b: string) {
  return [a, b].sort().join(":");
}

export function payloadContent(payload: SharedPayload): PaperContent {
  if (payload.kind === "paper") return payload.content;
  const { question, source, earlier, unitLabel } = payload.snapshot;
  const caseStudies = source ? [...(earlier ?? []), source] : [];
  const totalMarks = question.parts.reduce((sum, part) => sum + part.marks, 0);
  return { title: "", unitLabel, instructions: [], minutes: 0, totalMarks, caseStudies, questions: [{ ...question, caseStudyIndex: caseStudies.length - 1 }] };
}
