import type { OwnPlan, PlanName } from "@/lib/credits-plans";

const settings = { pro: "STRIPE_PRICE_PRO", tutor: "STRIPE_PRICE_TUTOR", school: "STRIPE_PRICE_SCHOOL_SEAT" } as const;

export function priceFor(plan: Exclude<PlanName, "free">) {
  return process.env[settings[plan]] || null;
}

export function ownPlanFor(price?: string | null): OwnPlan | null {
  if (!price) return null;
  if (price === priceFor("tutor")) return "tutor";
  return price === priceFor("pro") ? "pro" : null;
}
