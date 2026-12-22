import "server-only";
import Stripe from "stripe";

let client: Stripe | null = null;

export function stripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_PRICE_PRO);
}

export function stripe() {
  if (!process.env.STRIPE_SECRET_KEY) throw new Error("Stripe isn't set up");
  if (!client) client = new Stripe(process.env.STRIPE_SECRET_KEY, { timeout: 8000, maxNetworkRetries: 1 });
  return client;
}
