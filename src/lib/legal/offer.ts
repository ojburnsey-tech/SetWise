import { PLANS } from "@/lib/credits-plans";

export const COOLING_OFF_DAYS = 14;
export const PRICE_NOTICE_DAYS = 30;
export const REMINDER_DAYS = 10;
export const PRO_PENCE = 799;
export const SEAT_PENCE = 500;

export function pounds(pence: number) {
  return `£${(pence / 100).toFixed(2)}`;
}

export const PRO_KEY_INFORMATION: [string, string][] = [
  ["What you pay", `${pounds(PRO_PENCE)} today, then ${pounds(PRO_PENCE)} every month. This is the full price, including any VAT.`],
  ["How long it lasts", "Pro carries on, and you keep paying each month, until you end it. There is no minimum term."],
  ["The least you'll pay", `${pounds(PRO_PENCE)}, for one month.`],
  ["How to end it", "Open Plans, choose Cancel Pro and confirm. You can do this online at any time and you don't need to give notice. Cancel before your next payment date and you won't be charged again."],
  ["14 days to change your mind", "You can cancel within 14 days, starting the day after you subscribe, and get all your money back, even if you've used Pro. Our cancelling page has the full details."],
  ["Price changes", `The price can go up only if we email you at least ${PRICE_NOTICE_DAYS} days before. You can cancel before the new price starts.`],
  ["Reminders", `We email you about every six months, between 3 and ${REMINDER_DAYS} days before a payment, to remind you that Pro is still running. We also email before the first payment after a pause.`],
];

export const PRO_DESCRIPTION = `SetAndMark Pro: ${PLANS.pro.weekly} credits a week and up to ${PLANS.pro.window} in any five hours, with revision booklets, full mock papers, your own templates, your school crest and posting to Google Classroom. It works in an up-to-date web browser and needs an internet connection. Papers download as PDF and Word files with no copy protection. It starts as soon as your payment goes through.`;
