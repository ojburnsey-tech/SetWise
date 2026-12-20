export type PlanName = "free" | "pro" | "school";

export const PLANS: Record<PlanName, { label: string; weekly: number; window: number; price: string }> = {
  free: { label: "Free", weekly: 20, window: 8, price: "£0" },
  pro: { label: "Pro", weekly: 120, window: 40, price: "£7.99 a month" },
  school: { label: "School", weekly: 0, window: 40, price: "£5 per teacher a month" },
};
