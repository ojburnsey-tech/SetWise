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

async function g<T>(token: string, url: string, init: RequestInit = {}): Promise<T> {
  const r = await fetch(url, { signal:AbortSignal.timeout(12000), ...init, headers: { authorization: `Bearer ${token}`, ...(init.headers ?? {}) } });
  if (!r.ok) {
    throw new Error("Google refused (" + r.status + ")");
  }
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

export async function uploadPdf(token: string, name: string, pdf: Uint8Array) {
  const boundary = `sw${crypto.randomUUID()}`;
  const meta = JSON.stringify({ name, mimeType: "application/pdf" });
  const head = `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${meta}\r\n--${boundary}\r\nContent-Type: application/pdf\r\n\r\n`;
  const tail = `\r\n--${boundary}--`;
  const body = new Uint8Array([...new TextEncoder().encode(head), ...pdf, ...new TextEncoder().encode(tail)]);
  const file = await g<{ id: string }>(token, "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id", {
    method: "POST",
    headers: { "content-type": `multipart/related; boundary=${boundary}` },
    body,
  });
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

export async function postAssignment(
  token: string,
  courseId: string,
  opts: { title: string; description: string; fileId: string; kind: "assignment" | "material"; due: Due; draft: boolean; maxPoints: number },
) {
  const materials = [{ driveFile: { driveFile: { id: opts.fileId }, shareMode: "VIEW" } }];
  if (opts.kind === "material") {
    return g<{ alternateLink: string }>(token, `https://classroom.googleapis.com/v1/courses/${courseId}/courseWorkMaterials`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: opts.title, description: opts.description, materials, state: opts.draft ? "DRAFT" : "PUBLISHED" }),
    });
  }
  return g<{ alternateLink: string }>(token, `https://classroom.googleapis.com/v1/courses/${courseId}/courseWork`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: opts.title,
      description: opts.description,
      materials,
      workType: "ASSIGNMENT",
      state: opts.draft ? "DRAFT" : "PUBLISHED",
      maxPoints: opts.maxPoints,
      ...dueParts(opts.due),
    }),
  });
}

export async function scheduleMaterial(token: string, courseId: string, opts: { title: string; fileId: string; at: Date }) {
  return g(token, `https://classroom.googleapis.com/v1/courses/${courseId}/courseWorkMaterials`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      title: opts.title,
      materials: [{ driveFile: { driveFile: { id: opts.fileId }, shareMode: "VIEW" } }],
      state: "DRAFT",
      scheduledTime: opts.at.toISOString(),
    }),
  });
}
