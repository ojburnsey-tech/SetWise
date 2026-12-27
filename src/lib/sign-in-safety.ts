import { createHash, timingSafeEqual } from "node:crypto";

export function microsoftVerified(claims: object) {
  const claim = (claims as { xms_edov?: unknown }).xms_edov;
  return claim === true || claim === 1 || claim === "1" || claim === "true";
}

export function checkSecret(env: Record<string, string | undefined>) {
  const secret = env.BETTER_AUTH_SECRET ?? "";
  if (env.VERCEL_ENV === "production" && (secret.length < 32 || secret.includes("change-me"))) {
    throw new Error("Set BETTER_AUTH_SECRET to a new random string of at least 32 characters.");
  }
}

const digest = (value: string) => createHash("sha256").update(value).digest();

export function fromScheduler(req: Request) {
  const secret = process.env.CRON_SECRET;
  return Boolean(secret) && timingSafeEqual(digest(req.headers.get("authorization") ?? ""), digest(`Bearer ${secret}`));
}
