export type PlanName = "free" | "pro" | "tutor" | "school";
export type OwnPlan = "pro" | "tutor";

export const PLANS = {
  free: { label: "Free", credits: 3, per: "week" },
  pro: { label: "Pro", credits: 40, per: "month" },
  tutor: { label: "Tutor", credits: 60, per: "month" },
  school: { label: "School", monthlyPerSeat: 40 },
} as const satisfies Record<PlanName, { label: string; credits?: number; per?: "week" | "month"; monthlyPerSeat?: number }>;

export const DEMO_WEEKLY = 120;
export const MARKS_PER_CREDIT = 20;
export const OWN_PLANS: OwnPlan[] = ["pro", "tutor"];

export function isOwnPlan(plan: unknown): plan is OwnPlan {
  return OWN_PLANS.some((own) => own === plan);
}

export function allowance(plan: "free" | OwnPlan) {
  return `${PLANS[plan].credits} credits a ${PLANS[plan].per}`;
}

export function refills(plan: "free" | OwnPlan) {
  return refillsEvery(PLANS[plan].per);
}

export function classTests(plan: "free" | OwnPlan) {
  return Math.floor(PLANS[plan].credits / creditsFor(40));
}

export function creditsFor(marks: number) {
  return Math.max(1, Math.ceil(marks / MARKS_PER_CREDIT));
}

export function countCredits(n: number) {
  return `${n} credit${n === 1 ? "" : "s"}`;
}

export const PRO_KINDS = ["booklet", "mock"] as const;

export function needsPro(kind: string) {
  return PRO_KINDS.some((k) => k === kind);
}

function refillsEvery(per: "week" | "month") {
  return per === "week" ? "every Monday" : "on the 1st of each month";
}
