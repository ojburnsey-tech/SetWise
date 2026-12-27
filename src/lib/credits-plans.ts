export type PlanName = "free" | "pro" | "school";

export const PLANS = {
  free: { label: "Free", weekly: 3 },
  pro: { label: "Pro", weekly: 15 },
  school: { label: "School", monthlyPerSeat: 40 },
} as const;

export const DEMO_WEEKLY = 120;
export const MARKS_PER_CREDIT = 20;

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
