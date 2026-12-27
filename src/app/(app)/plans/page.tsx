import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import Link from "next/link";
import { openPortal, resumePro } from "@/app/actions/billing";
import { PageHead } from "@/components/app/page-head";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Notice } from "@/components/ui/field";
import { Meter, Panel, Pill } from "@/components/ui/panel";
import { PLANS, demoOpen, getPlan, pageUsage } from "@/lib/credits";
import { MARKS_PER_CREDIT } from "@/lib/credits-plans";
import { pounds, PRO_PENCE, SEAT_PENCE } from "@/lib/legal/offer";
import { canWithdraw, currentContract, longDate } from "@/lib/contracts";
import { firstPayment, pausedNow } from "@/lib/pause";
import { salesOpen } from "@/lib/ops/sales";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { schoolsEmail } from "@/lib/site";

export const metadata: Metadata = { title: "Plans and credits" };

function d(x: Date) {
  return x.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

export default async function Plans({ searchParams }: { searchParams: Promise<{ done?: string; existing?: string; seats?: string; unavailable?: string; setup?: string; checking?: string; check?: string; resumed?: string }> }) {
  const { user, dept } = await requireTeacher();
  const sp = await searchParams;
  const [plan, usage, personal] = await Promise.all([getPlan(user.id, dept?.org.id), pageUsage(user.id, dept?.org.id), getPlan(user.id)]);
  const hasPersonal = Boolean(personal.status && !["canceled", "incomplete_expired"].includes(personal.status));
  const admin = dept ? await isDepartmentAdmin(user.id, dept.org.id) : false;
  const ready = salesOpen();
  const contract = await currentContract(user.id);
  const price = pounds(contract?.pricePence ?? PRO_PENCE);
  const paused = Boolean(personal.pausedUntil && personal.pausedUntil > new Date() && hasPersonal && !personal.cancelAtPeriodEnd);
  const offNow = paused && pausedNow(personal);
  const refundable = Boolean(contract && canWithdraw(contract));
  return (
    <>
      <PageHead title="Plans and credits" lede={`You're on ${PLANS[plan.plan].label}.`} actions={<ButtonLink href="/plans/credits" variant="outline">Credit history</ButtonLink>} />
      <div className="mb-4 flex flex-col gap-3">
        {sp.done ? <Notice tone="info">We’re checking your payment. Refresh to see your confirmed plan.</Notice> : null}
        {paused && personal.pausedUntil ? (
          <Notice tone="info">
            {offNow ? `Pro is paused until ${longDate(personal.pausedUntil)}.` : `Pro stays on until ${longDate(personal.pausedFrom!)}. It's then paused until ${longDate(personal.pausedUntil)}.`} You won&apos;t be charged while it&apos;s paused.
            {personal.periodEnd ? ` Your next payment is ${price} on ${longDate(firstPayment(personal.periodEnd, personal.pausedUntil))}.` : ""}
          </Notice>
        ) : null}
        {sp.resumed && !paused ? <Notice tone="info">Pro is running again.</Notice> : null}
        {sp.check ? <Notice>Your plan changed while this page was open. Check the details below, then try again.</Notice> : null}
        {sp.checking ? <Notice>We&apos;re still checking a payment you started. Wait 10 minutes, then try again. You won&apos;t be charged twice.</Notice> : null}
        {plan.status === "past_due" ? <Notice>Payment is overdue. Check your payment method in billing.</Notice> : null}
        {sp.existing ? <Notice>A subscription or checkout is already open. Check your plan before trying again.</Notice> : null}
        {sp.seats ? <Notice>Include your team and outstanding invitations in the seat count.</Notice> : null}
        {sp.unavailable ? <Notice>Payments are unavailable. Check your plan before trying again.</Notice> : null}
        {sp.setup || !ready ? <Notice>Paid plans aren't open yet. You can keep using the free plan.</Notice> : null}
        {personal.cancelAtPeriodEnd && personal.periodEnd ? <Notice>Pro is cancelled and stays on until {d(personal.periodEnd)}.</Notice> : null}
      </div>
      {demoOpen() ? <div className="mb-4"><Notice tone="info">This is a demo copy, so everything is open and papers cost nothing to make.</Notice></div> : null}
      <Panel className="mb-6">
        {usage.department ? (
          <div>
            <div className="flex justify-between text-sm">
              <span>Your share this month</span>
              <span className="font-semibold">
                {usage.department.mine} of {usage.department.myLimit}
              </span>
            </div>
            <div className="mt-1.5">
              <Meter value={usage.department.mine} max={usage.department.myLimit} label="Your department credits" />
            </div>
          </div>
        ) : (
          <div>
            <div className="flex justify-between text-sm">
              <span>This week</span>
              <span className="font-semibold">
                {usage.weekly.used} of {usage.weekly.limit} used
              </span>
            </div>
            <div className="mt-1.5">
              <Meter value={usage.weekly.used} max={usage.weekly.limit} label="Weekly credits used" />
            </div>
            <p className="m-0 mt-1 text-[13px] text-text-3">Refills on Monday</p>
          </div>
        )}
      </Panel>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel className="flex flex-col gap-3">
          <h2 className="m-0 text-[20px] font-[680]">Free {plan.plan === "free" ? <Pill>Your plan</Pill> : null}</h2>
          <p className="m-0 text-[32px] font-[700] tracking-[-0.03em]">£0</p>
          <p className="m-0 text-text-2">{PLANS.free.weekly} credits a week, enough for a class test and a quiz. Every built-in design is included.</p>
        </Panel>
        <Panel className="flex flex-col gap-3 ring-2 ring-ink">
          <h2 className="m-0 text-[20px] font-[680]">Pro {plan.plan === "pro" ? <Pill>Your plan</Pill> : null}</h2>
          <p className="m-0">
            <span className="text-[32px] font-[700] tracking-[-0.03em]">{pounds(PRO_PENCE)}</span> <span className="text-text-3">a month</span>
          </p>
          <p className="m-0 text-text-2">{PLANS.pro.weekly} credits a week, about 7 class tests. Booklets, full mocks, your own templates, your crest and Classroom posting.</p>
          <div className="mt-auto">
            {hasPersonal ? (
              <div className="flex flex-col gap-2">
                {plan.plan === "school" ? <Notice>You also have a personal Pro subscription. Manage it here.</Notice> : null}
                <SafeForm action={openPortal.bind(null, "user")}>
                  <Button type="submit" variant="outline" className="w-full">
                    Card and receipts
                  </Button>
                </SafeForm>
                {paused ? (
                  <SafeForm action={resumePro}>
                    <input type="hidden" name="charge" value={offNow ? "yes" : "no"} />
                    <Button type="submit" className="w-full">{offNow ? `Pay ${price} and start Pro now` : "Keep Pro over the summer"}</Button>
                    <p className="m-0 mt-1.5 text-[13px] text-text-3">{offNow ? "You then pay on today's date each month." : "Payments carry on as normal."}</p>
                  </SafeForm>
                ) : null}
                {!personal.cancelAtPeriodEnd || refundable ? (
                  <Link href="/plans/cancel" className="text-center text-sm">
                    {personal.cancelAtPeriodEnd ? "Get a refund" : "Cancel Pro"}
                  </Link>
                ) : null}
              </div>
            ) : plan.plan === "free" ? (
              ready ? (
                <ButtonLink href="/plans/order?plan=pro" className="w-full">Move to Pro</ButtonLink>
              ) : (
                <Button className="w-full" disabled>Move to Pro</Button>
              )
            ) : null}
          </div>
        </Panel>
        <Panel className="flex flex-col gap-3">
          <h2 className="m-0 text-[20px] font-[680]">School {plan.plan === "school" ? <Pill>Your plan</Pill> : null}</h2>
          <p className="m-0">
            <span className="text-[32px] font-[700] tracking-[-0.03em]">£{SEAT_PENCE / 100}</span> <span className="text-text-3">per teacher a month</span>
          </p>
          <p className="m-0 text-text-2">Everything in Pro for the whole department, with a shared pool of {PLANS.school.monthlyPerSeat} credits a month for each teacher.</p>
          <div className="mt-auto">
            {plan.plan === "school" ? (
              admin ? (
                <SafeForm action={openPortal.bind(null, "organization")}>
                  <Button type="submit" variant="outline" className="w-full">
                    Manage billing
                  </Button>
                </SafeForm>
              ) : (
                <p className="m-0 text-sm text-text-3">Your department head manages billing.</p>
              )
            ) : admin ? (
              <form action="/plans/order" className="flex flex-col gap-2">
                <input type="hidden" name="plan" value="school" />
                <label className="text-sm font-semibold" htmlFor="seats">
                  Teachers
                </label>
                <Input id="seats" name="seats" type="number" min={1} max={200} defaultValue={5} />
                <Button type="submit" className="w-full" disabled={!ready}>
                  Pay by card
                </Button>
                {schoolsEmail() ? (
                  <a href={`mailto:${schoolsEmail()}?subject=Setwise%20school%20invoice`} className="text-center text-sm">
                    Need an invoice instead?
                  </a>
                ) : null}
              </form>
            ) : (
              <Link href="/department" className="text-sm font-semibold">
                Set up a department first
              </Link>
            )}
          </div>
        </Panel>
      </div>
      <p className="mt-5 px-1 text-sm text-text-3">Every {MARKS_PER_CREDIT} marks uses 1 credit, so a 40-mark class test uses 2. Remaking a question uses 1. Opening, editing and downloading is free.</p>
    </>
  );
}
