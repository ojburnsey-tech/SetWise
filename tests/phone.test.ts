import { createDecipheriv, createECDH, createHmac, createPublicKey, randomBytes, verify } from "node:crypto";
import { readFileSync } from "node:fs";
import { beforeAll, beforeEach, expect, it, vi } from "vitest";
import { eq } from "drizzle-orm";

const f = vi.hoisted(() => {
  process.env.PGLITE_DIR = "memory://";
  delete process.env.DATABASE_URL;
  delete process.env.RESEND_API_KEY;
  process.env.BETTER_AUTH_SECRET = "test-only-0123456789abcdef0123456789abcdef";
  process.env.BETTER_AUTH_URL = "https://example.invalid";
  process.env.NEXT_PUBLIC_APP_URL = "https://example.invalid";
  return { id: "teacher", send: vi.fn(), signedIn: true };
});
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({ headers: async () => new Headers(), cookies: async () => ({ set() {}, get() {} }) }));
vi.mock("@/lib/email/send", () => ({ sendEmail: f.send, emailConfigured: () => true }));
vi.mock("@/lib/session", () => ({ requireUser: async () => ({ user: { id: f.id } }), getDepartment: async () => null }));

const { generateVAPIDKeys } = await import("web-push");
const { auth } = await import("@/lib/auth");
const { db, dbReady } = await import("@/lib/db");
const { user } = await import("@/lib/db/auth-schema");
const { paper, phonePush } = await import("@/lib/db/app-schema");
const { pocketFor } = await import("@/lib/phone/pocket-papers");
const { POCKET_PAPERS } = await import("@/lib/phone/types");
const { addPhone, notifyPhones, pushServiceAllowed, subscriptionInput } = await import("@/lib/phone/push");
const { savePhone, forgetPhone } = await import("@/app/actions/phone");
const manifest = (await import("@/app/manifest")).default;
const { LAUNCH_SCREENS } = await import("@/lib/phone/launch-screens");

const keys = generateVAPIDKeys();
const phone = (name: string) => {
  const device = createECDH("prime256v1");
  const auth = randomBytes(16);
  return { device, auth, input: { endpoint: `https://fcm.googleapis.com/fcm/send/${name}`, keys: { p256dh: device.generateKeys("base64url"), auth: auth.toString("base64url") } } };
};
const content = (word: string) => ({
  title: "Old title", unitLabel: "AS 1", instructions: [], minutes: 10, totalMarks: 2, caseStudies: [],
  questions: [{ number: 1, topic: "Motivation", commandWord: "State", check: { state: "passed" as const }, parts: [{ label: "(a)", marks: 2, answerLines: 2, text: word, originalText: "First draft" }], markScheme: [{ label: "(a)", marks: 2, guidance: ["Key point"] }] }],
});
const request = { board: "CCEA", subject: "ccea-business", level: "AS", unit: "AS 1", topics: ["Motivation"], minutes: 10, marks: 2, kind: "quiz" as const, includeModelAnswers: true, className: "13B" };
const add = (userId: string, title: string, minutesAgo: number, status = "ready") =>
  db.insert(paper).values({ userId, title, status, kind: "quiz", request, content: content(title), createdAt: new Date(Date.now() - minutesAgo * 60000) }).returning().then(([row]) => row);

beforeAll(async () => {
  await dbReady();
  await db.insert(user).values(["teacher", "other"].map((id) => ({ id, name: id, email: `${id}@example.invalid`, emailVerified: true })));
}, 30000);

beforeEach(async () => {
  vi.unstubAllGlobals();
  vi.stubEnv("PUSH_PUBLIC_KEY", keys.publicKey);
  vi.stubEnv("PUSH_PRIVATE_KEY", keys.privateKey);
  f.id = "teacher";
  await db.delete(phonePush);
});

it("saves only the teacher's own newest finished papers", async () => {
  await add("other", "Not yours", 0);
  await add("teacher", "Still writing", 0, "generating");
  const gone = await add("teacher", "Newest", 1);
  for (let i = 0; i < POCKET_PAPERS + 2; i++) await add("teacher", `Paper ${i}`, 10 + i);
  const first = await pocketFor("teacher");
  expect(first.papers.map((p) => p.title)).toEqual(["Newest", ...Array.from({ length: POCKET_PAPERS - 1 }, (_, i) => `Paper ${i}`)]);
  expect(first.papers[0].content.title).toBe("Newest");
  expect(JSON.stringify(first)).not.toMatch(/Not yours|Still writing|First draft|"check"/);
  expect(JSON.stringify(first)).toContain("Key point");
  expect((await pocketFor("teacher")).version).toBe(first.version);
  await db.update(paper).set({ status: "deleted" }).where(eq(paper.id, gone.id));
  const next = await pocketFor("teacher");
  expect(next.version).not.toBe(first.version);
  expect(next.papers.some((p) => p.title === "Newest")).toBe(false);
});

it("only sends to the phone companies' own addresses", () => {
  for (const good of ["https://fcm.googleapis.com/fcm/send/x", "https://web.push.apple.com/x", "https://updates.push.services.mozilla.com/wpush/v2/x", "https://wns2-db5p.notify.windows.com/w/?token=x"]) expect(pushServiceAllowed(good), good).toBe(true);
  for (const bad of ["http://fcm.googleapis.com/x", "https://localhost/x", "https://169.254.169.254/x", "https://fcm.googleapis.com.evil.example/x", "https://evilpush.apple.com/x", "https://fcm.googleapis.com:8443/x", "https://a@web.push.apple.com/x", "nonsense"]) expect(pushServiceAllowed(bad), bad).toBe(false);
  expect(subscriptionInput.safeParse({ ...phone("x").input, keys: { p256dh: "short", auth: "short" } }).success).toBe(false);
});

it("sends a notification only that phone can read, signed by Setwise", async () => {
  const { device, auth: secret, input } = phone("one");
  await addPhone("teacher", input);
  const calls: { url: string; init: RequestInit }[] = [];
  vi.stubGlobal("fetch", async (url: string, init: RequestInit) => { calls.push({ url, init }); return new Response(null, { status: 201 }); });
  const note = { title: "Your paper is ready", body: "Motivation quiz", url: "/papers/1" };
  expect(await notifyPhones("teacher", note)).toBe(1);
  expect(calls[0].url).toBe(input.endpoint);
  const headers = calls[0].init.headers as Record<string, string>;
  const body = Buffer.from(calls[0].init.body as Uint8Array);
  expect(body.toString("latin1")).not.toContain("Motivation");

  const hmac = (key: Buffer, data: Buffer) => createHmac("sha256", key).update(data).digest();
  const from = body.subarray(21, 21 + body[20]);
  const shared = hmac(hmac(secret, device.computeSecret(from)), Buffer.concat([Buffer.from("WebPush: info\0"), device.getPublicKey(), from, Buffer.from([1])]));
  const root = hmac(body.subarray(0, 16), shared);
  const cut = (name: string, size: number) => hmac(root, Buffer.concat([Buffer.from(`Content-Encoding: ${name}\0`), Buffer.from([1])])).subarray(0, size);
  const sealed = body.subarray(21 + body[20]);
  const open = createDecipheriv("aes-128-gcm", cut("aes128gcm", 16), cut("nonce", 12));
  open.setAuthTag(sealed.subarray(-16));
  const plain = Buffer.concat([open.update(sealed.subarray(0, -16)), open.final()]);
  expect(JSON.parse(plain.toString().replace(/\x02\0*$/, ""))).toEqual(note);

  const token = headers.Authorization.match(/t=([^,]+)/)![1].split(".");
  const point = Buffer.from(keys.publicKey, "base64url");
  const publicKey = createPublicKey({ format: "jwk", key: { kty: "EC", crv: "P-256", x: point.subarray(1, 33).toString("base64url"), y: point.subarray(33).toString("base64url") } });
  expect(verify("sha256", Buffer.from(token.slice(0, 2).join(".")), { key: publicKey, dsaEncoding: "ieee-p1363" }, Buffer.from(token[2], "base64url"))).toBe(true);
  expect(JSON.parse(Buffer.from(token[1], "base64url").toString()).aud).toBe("https://fcm.googleapis.com");
});

it("forgets phones that have gone and survives ones that don't answer", async () => {
  await addPhone("teacher", phone("gone").input);
  await addPhone("teacher", phone("broken").input);
  await addPhone("teacher", phone("fine").input);
  vi.stubGlobal("fetch", async (url: string) => {
    if (url.endsWith("broken")) throw new Error("No answer");
    return new Response(null, { status: url.endsWith("gone") ? 410 : 201 });
  });
  expect(await notifyPhones("teacher", { title: "a", body: "b", url: "/" })).toBe(1);
  expect((await db.select().from(phonePush)).map((row) => row.endpoint.split("/").pop()).sort()).toEqual(["broken", "fine"]);
  vi.stubEnv("PUSH_PRIVATE_KEY", "");
  expect(await notifyPhones("teacher", { title: "a", body: "b", url: "/" })).toBe(0);
});

it("moves a shared phone to whoever signed in last", async () => {
  const { input } = phone("shared");
  expect(await savePhone(input)).toEqual({ ok: true });
  f.id = "other";
  expect(await savePhone(input)).toEqual({ ok: true });
  expect((await db.select().from(phonePush)).map((row) => row.userId)).toEqual(["other"]);
  f.id = "teacher";
  await forgetPhone(input.endpoint);
  expect(await db.select().from(phonePush)).toHaveLength(1);
  f.id = "other";
  await forgetPhone(input.endpoint);
  expect(await db.select().from(phonePush)).toHaveLength(0);
  expect(await savePhone({ endpoint: "https://localhost/x", keys: input.keys })).toHaveProperty("error");
  for (let i = 0; i < 12; i++) await addPhone("teacher", phone(`many-${i}`).input);
  expect(await db.select().from(phonePush)).toHaveLength(10);
});

it("puts a code in the sign-in email and keeps only a scrambled copy", async () => {
  const { verification } = await import("@/lib/db/auth-schema");
  await auth.api.signInMagicLink({ body: { email: "New.Person@example.invalid" }, headers: new Headers() });
  const [mail] = f.send.mock.calls.at(-1)!;
  expect(mail.devCode).toMatch(/^\d{6}$/);
  const spaced = `${mail.devCode.slice(0, 3)} ${mail.devCode.slice(3)}`;
  expect(mail.html).toContain(spaced);
  expect(mail.text).toContain(spaced);
  expect(JSON.stringify(await db.select().from(verification))).not.toContain(mail.devCode);
  const signedIn = await auth.api.signInEmailOTP({ body: { email: "new.person@example.invalid", otp: mail.devCode }, headers: new Headers() });
  expect(signedIn.user).toMatchObject({ email: "new.person@example.invalid", emailVerified: true });
  await expect(auth.api.signInEmailOTP({ body: { email: "new.person@example.invalid", otp: mail.devCode }, headers: new Headers() })).rejects.toThrow();
});

it("has a picture for every icon and launch screen it names", () => {
  const size = (file: string) => { const png = readFileSync(`public${file}`); return [png.readUInt32BE(16), png.readUInt32BE(20)]; };
  for (const icon of manifest().icons!) expect(size(icon.src).join("x")).toBe(icon.sizes);
  for (const { url } of LAUNCH_SCREENS) expect(url).toContain(size(url).join("x"));
  expect(new Set(LAUNCH_SCREENS.map((screen) => screen.media)).size).toBe(LAUNCH_SCREENS.length);
});
