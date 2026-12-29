import { contactLine, legalIdentity } from "./identity";
import { PRICE_NOTICE_DAYS, REMINDER_DAYS } from "./offer";

export function cancellingText(id = legalIdentity()) {
  return `
This page covers our plans for one person, Pro and Tutor. Where it says Pro, the same applies to Tutor.

## Cancel Pro or Tutor online

- Sign in and open [Plans](/plans/cancel).
- Choose Cancel Pro or Cancel Tutor.
- Confirm. You can tell us why you're leaving, but you don't have to.

You can do this at any time. There's no notice period, no fee and no need to contact us. You keep Pro until the end of the month you've paid for, and we don't charge you again. We email you within 24 hours to confirm the date it ends.

## Changed your mind in the first 14 days?

You have a legal right to cancel within 14 days without giving a reason. The 14 days start on the day after you subscribe and finish at the end of the fourteenth day.

**We give back everything you've paid, even if you've used Pro.** We don't deduct anything for papers you've made.

To use this right, choose "Cancel today and get my money back" on the [cancel page](/plans/cancel), or tell us clearly in any other way. ${contactLine(id)} You're in time if you send your message before the 14 days end.

Pro ends straight away. We send the refund to the card you paid with, without undue delay and within 14 days at the latest.

This right applies when you first subscribe, and again each time you start a new subscription. Pro is a monthly plan without a free trial, so it has no separate cancellation period when it renews. You can still end it at any time.

## Cancellation form

You don't have to use this form. You can copy it into an email if it helps.

To Setwise, ${id.email ?? "[email address]"}, ${id.address ?? "[address]"}. I want to cancel my contract for Setwise [Pro or Tutor]. I subscribed on: [date]. My name: [name]. The email address on my account: [email]. Today's date: [date].

## Reminders and price changes

While Pro is running, we email you about every six months, between 3 and ${REMINDER_DAYS} days before a payment, with the date, the amount and how to cancel. We also email before the first payment after a pause.

We'll email you at least ${PRICE_NOTICE_DAYS} days before any price rise, so you can leave first.

## If something is wrong with Setwise

Your right to cancel is separate from your rights when a service or digital content is faulty. See section 13 of the [terms](/terms).

## School plans

School plans are contracts with a school rather than with a consumer. A department admin can end one at any time from Plans, under Manage billing. See the [School terms](/school-terms).
`;
}
