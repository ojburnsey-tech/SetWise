import { allowance, PLANS, type OwnPlan } from "@/lib/credits-plans";

export const COOLING_OFF_DAYS = 14;
export const PRICE_NOTICE_DAYS = 30;
export const REMINDER_DAYS = 10;
export const PRO_PENCE = 999;
export const TUTOR_PENCE = 1499;
export const SEAT_PENCE = 500;

export function pounds(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export const OWN_PENCE: Record<OwnPlan, number> = { pro: PRO_PENCE, tutor: TUTOR_PENCE };

export function keyInformation(plan: OwnPlan): [string, string][] {
  const { label } = PLANS[plan];
  const price = pounds(OWN_PENCE[plan]);
  return [
    ["What you pay", `${price} today, then ${price} every month. This is the full price, including any VAT.`],
    ["How long it lasts", `${label} carries on, and you keep paying each month, until you end it. There is no minimum term.`],
    ["The least you'll pay", `${price}, for one month.`],
    ["How to end it", `Open Plans, choose Cancel ${label} and confirm. You can do this online at any time and you don't need to give notice. Cancel before your next payment date and you won't be charged again.`],
    ["14 days to change your mind", `You can cancel within 14 days, starting the day after you subscribe, and get all your money back, even if you've used ${label}. Our cancelling page has the full details.`],
    ["Price changes", `The price can go up only if we email you at least ${PRICE_NOTICE_DAYS} days before. You can cancel before the new price starts.`],
    ["Reminders", `We email you about every six months, between 3 and ${REMINDER_DAYS} days before a payment, to remind you that ${label} is still running. We also email before the first payment after a pause.`],
  ];
}

const FEATURES: Record<OwnPlan, string> = {
  pro: "your own templates, your school crest and posting to Google Classroom",
  tutor: "your own templates, your own name and logo on papers and posting to Google Classroom",
};

export function planDescription(plan: OwnPlan) {
  return `Setwise ${PLANS[plan].label}: ${allowance(plan)}, with revision booklets, full mock papers, ${FEATURES[plan]}. It works in an up-to-date web browser and needs an internet connection. Papers download as PDF and Word files with no copy protection. It starts as soon as your payment goes through.`;
}
