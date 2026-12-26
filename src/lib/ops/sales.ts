import "server-only";
import { legalReady } from "@/lib/legal/identity";
import { stripeConfigured } from "@/lib/stripe";

export function salesOpen() {
  return stripeConfigured() && Boolean(process.env.STRIPE_WEBHOOK_SECRET) && legalReady();
}
