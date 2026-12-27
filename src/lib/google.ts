import "server-only";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { account } from "@/lib/db/auth-schema";

export const CLASSROOM_SCOPES = [
  "https://www.googleapis.com/auth/classroom.courses.readonly",
  "https://www.googleapis.com/auth/classroom.coursework.students",
  "https://www.googleapis.com/auth/classroom.courseworkmaterials",
  "https://www.googleapis.com/auth/drive.file",
];

export async function googleAccount(userId: string) {
  const rows = await db.select().from(account).where(and(eq(account.userId, userId), eq(account.providerId, "google"))).limit(1);
  return rows[0] ?? null;
}

export async function classroomStatus(userId: string) {
  const acc = await googleAccount(userId);
  if (!acc) return { connected: false as const };
  const granted = (acc.scope ?? "").split(/[ ,]+/);
  const ok = CLASSROOM_SCOPES.every((s) => granted.includes(s));
  return ok ? { connected: true as const, accountId: acc.id } : { connected: false as const, partial: true };
}

export async function googleToken(userId: string) {
  const acc = await googleAccount(userId);
  if (!acc) throw new Error("Google isn't connected");
  const granted = (acc.scope ?? "").split(/[ ,]+/);
  if (!CLASSROOM_SCOPES.every(scope => granted.includes(scope))) throw new Error("Google access expired");
  const res = await auth.api.getAccessToken({ body: { accountId: acc.id, userId }, headers: await headers() }).catch(() => null);
  const expired = res?.accessTokenExpiresAt && !(new Date(res.accessTokenExpiresAt).getTime() > Date.now());
  if (!res?.accessToken || expired || (res.scopes && !CLASSROOM_SCOPES.every(scope => res.scopes?.includes(scope)))) {
    throw new Error("Google sign-in has expired. Connect again.");
  }
  return res.accessToken;
}

export class GoogleError extends Error {
  constructor(readonly status: number) {
    super("Google refused (" + status + ")");
  }
}

async function g<T>(token: string, url: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(url, { signal:AbortSignal.timeout(12000), ...init, headers: { authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (!r.ok) throw new GoogleError(r.status);
  return r.json() as Promise<T>;
}

export async function disconnectGoogle(userId: string) {
  const acc = await googleAccount(userId);
  if (!acc) return;
  const res = await auth.api.getAccessToken({ body: { accountId: acc.id, userId }, headers: await headers() }).catch(() => null);
  if (res?.accessToken) {
    await fetch("https://oauth2.googleapis.com/revoke", {
      method: "POST",
      headers: { "content-type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ token: res.accessToken }),
      signal: AbortSignal.timeout(8000),
    }).catch(() => console.warn("[google] Could not reach Google to revoke access"));
  }
  await db.update(account).set({ accessToken: null, refreshToken: null, idToken: null, accessTokenExpiresAt: null, refreshTokenExpiresAt: null, scope: null }).where(eq(account.id, acc.id));
}

export type Course = { id: string; name: string; section?: string };

export async function listCourses(token: string) {
  const data = await g<{ courses?: Course[] }>(token, "https://classroom.googleapis.com/v1/courses?teacherId=me&courseStates=ACTIVE&pageSize=50");
  return data.courses ?? [];
}

export async function uploadPdf(token: string, name: string, pdf: Uint8Array, replace?: string) {
  const boundary = `sw${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name, mimeType: "application/pdf" });
  const head = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const body = new Uint8Array([...new TextEncoder().encode(head), ...pdf, ...new TextEncoder().encode(tail)]);
  const file = await g<{ id: string; trashed?: boolean }>(token, `https://www.googleapis.com/upload/drive/v3/files${replace ? `/${encodeURIComponent(replace)}` : ""}?uploadType=multipart&fields=id,trashed`, {
    method: replace ? "PATCH" : "POST",
    headers: { "content-type": `multipart/related; boundary=${boundary}` },
    body,
  });
  if (file.trashed) throw new GoogleError(404);
  return file.id;
}

type Due = { date: string; time: string } | null;

export function londonToUtc(date: string, time: string) {
  const utc = Date.parse(`${date}T${time}:00Z`);
  if (!Number.isFinite(utc)) return new Date(NaN);
  const london = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London", hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
  });
  const matches = [utc, utc - 3600000].filter(candidate => {
    const parts = Object.fromEntries(london.formatToParts(candidate).map(part => [part.type, part.value]));
    return date === `${parts.year}-${parts.month}-${parts.day}` && time === `${parts.hour}:${parts.minute}`;
  });
  return new Date(matches.length === 1 ? matches[0] : NaN);
}

function dueParts(due: Due) {
  if (!due) return {};
  const d = londonToUtc(due.date, due.time);
  return {
    dueDate: { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() },
    dueTime: { hours: d.getUTCHours(), minutes: d.getUTCMinutes() },
  };
}

export type ClassroomKind = "assignment" | "material";
export type ClassroomItem = { id: string; alternateLink: string; state?: string; materials?: { driveFile?: { driveFile?: { id?: string } } }[] };

const itemsUrl = (courseId: string, kind: ClassroomKind) =>
  `https://classroom.googleapis.com/v1/courses/${courseId}/${kind === "material" ? "courseWorkMaterials" : "courseWork"}`;

const json = (method: string, body: object): RequestInit => ({ method, headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

type Post = { title: string; description: string; kind: ClassroomKind; due: Due; draft: boolean; maxPoints: number };

export async function postItem(token: string, courseId: string, opts: Post & { fileId: string }) {
  return g<ClassroomItem>(token, itemsUrl(courseId, opts.kind), json("POST", {
    title: opts.title,
    description: opts.description,
    materials: [{ driveFile: { driveFile: { id: opts.fileId }, shareMode: "VIEW" } }],
    state: opts.draft ? "DRAFT" : "PUBLISHED",
    ...(opts.kind === "assignment" ? { workType: "ASSIGNMENT", maxPoints: opts.maxPoints, ...dueParts(opts.due) } : {}),
  }));
}

export async function changeItem(token: string, courseId: string, itemId: string, opts: Post) {
  const fields = {
    title: opts.title,
    description: opts.description,
    ...(opts.draft ? {} : { state: "PUBLISHED" }),
    ...(opts.kind === "assignment" ? { maxPoints: opts.maxPoints, ...dueParts(opts.due) } : {}),
  };
  const mask = opts.kind === "assignment" ? [...new Set([...Object.keys(fields), "dueDate", "dueTime"])] : Object.keys(fields);
  return g<ClassroomItem>(token, `${itemsUrl(courseId, opts.kind)}/${itemId}?updateMask=${mask.join(",")}`, json("PATCH", fields));
}

export async function readItem(token: string, courseId: string, kind: ClassroomKind, itemId: string) {
  try {
    const item = await g<ClassroomItem>(token, `${itemsUrl(courseId, kind)}/${itemId}`);
    return item.state === "DELETED" ? null : item;
  } catch (error) {
    if (error instanceof GoogleError && error.status === 404) return null;
    throw error;
  }
}

export async function findItem(token: string, courseId: string, kind: ClassroomKind, fileId: string) {
  const states = kind === "material" ? "courseWorkMaterialStates" : "courseWorkStates";
  let page = "";
  for (let go = 0; go < 5; go++) {
    const data = await g<{ courseWork?: ClassroomItem[]; courseWorkMaterial?: ClassroomItem[]; nextPageToken?: string }>(
      token, `${itemsUrl(courseId, kind)}?${states}=PUBLISHED&${states}=DRAFT&orderBy=updateTime%20desc&pageSize=100${page ? `&pageToken=${encodeURIComponent(page)}` : ""}`,
    );
    const found = (data.courseWork ?? data.courseWorkMaterial ?? []).find((item) => item.materials?.some((m) => m.driveFile?.driveFile?.id === fileId));
    if (found) return found;
    if (!data.nextPageToken) return null;
    page = data.nextPageToken;
  }
  return null;
}

export async function removeItem(token: string, courseId: string, kind: ClassroomKind, itemId: string) {
  await g(token, `${itemsUrl(courseId, kind)}/${itemId}`, { method: "DELETE" });
}

export async function scheduleScheme(token: string, courseId: string, opts: { title: string; fileId: string; at: Date; itemId?: string | null }) {
  const scheduledTime = opts.at.toISOString();
  const url = itemsUrl(courseId, "material");
  if (opts.itemId) return g<ClassroomItem>(token, `${url}/${opts.itemId}?updateMask=title,scheduledTime`, json("PATCH", { title: opts.title, scheduledTime }));
  return g<ClassroomItem>(token, url, json("POST", {
    title: opts.title,
    materials: [{ driveFile: { driveFile: { id: opts.fileId }, shareMode: "VIEW" } }],
    state: "DRAFT",
    scheduledTime,
  }));
}
