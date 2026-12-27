import "server-only";
import type Stripe from "stripe";
import type { operation } from "@/lib/db/app-schema";
import { stripe, stripeConfigured } from "@/lib/stripe";

export const ATTEMPT_MS = 23 * 3600000;
export const SETTLE_MS = 10 * 60000;
const MOST_SESSIONS = 2000;

type Receipt = typeof operation.$inferSelect;
export type Recovered = { session: Stripe.Checkout.Session | null };

export function startedAt(receipt: Pick<Receipt, "expiresAt">) {
  return receipt.expiresAt ? new Date(receipt.expiresAt.getTime() - ATTEMPT_MS) : null;
}

export function settled(receipt: Pick<Receipt, "expiresAt">, now = new Date()) {
  const start = startedAt(receipt);
  return Boolean(start && now.getTime() - start.getTime() > SETTLE_MS);
}

export async function findCheckout(receipt: Receipt): Promise<Recovered> {
  const start = startedAt(receipt);
  if (!start || !receipt.externalId) throw new Error("Nothing to look for");
  const reference = receipt.key.slice("checkout:".length);
  const seconds = Math.floor(start.getTime() / 1000);
  const range = { gte: seconds - 300, lte: seconds + ATTEMPT_MS / 1000 + 300 };
  let seen = 0;
  let after: string | undefined;
  let found: Stripe.Checkout.Session | null = null;
  while (true) {
    const page = await stripe().checkout.sessions.list({ created: range, limit: 100, starting_after: after });
    for (const session of page.data) {
      if (session.client_reference_id !== reference) continue;
      if (session.status !== "expired") return { session };
      if (!found) found = session;
    }
    seen += page.data.length;
    after = page.data.at(-1)?.id;
    if (!page.has_more || !after) return { session: found };
    if (seen >= MOST_SESSIONS) throw new Error("Too many payments to check");
  }
}

export function subscriptionOf(session: Stripe.Checkout.Session) {
  return typeof session.subscription === "string" ? session.subscription : session.subscription?.id;
}

export async function mayStillBuy(receipt: Receipt, finished: string[]) {
  if (!["creating", "checkout"].includes(receipt.state) || !receipt.externalId) return false;
  if (!stripeConfigured()) return true;
  try {
    const session = receipt.state === "creating" ? (await findCheckout(receipt)).session : await stripe().checkout.sessions.retrieve(receipt.externalId);
    if (!session) return !settled(receipt);
    if (session.status === "expired") return false;
    const linked = subscriptionOf(session);
    return !(session.status === "complete" && linked && finished.includes(linked));
  } catch {
    return true;
  }
}
