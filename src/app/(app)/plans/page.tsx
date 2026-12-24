import type { Metadata } from "next";
import Link from "next/link";
import { openPortal } from "@/app/actions/billing";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Notice } from "@/components/ui/field";
import { Meter, Panel, PageTitle, Pill } from "@/components/ui/panel";
import { PLANS, getPlan, pageUsage } from "@/lib/credits";
import { stripeConfigured } from "@/lib/stripe";
import { canWithdraw, currentContract } from "@/lib/contracts";
import { legalReady } from "@/lib/legal/identity";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";
import { schoolsEmail } from "@/lib/site";

export const metadata: Metadata = { title: "Plans and credits" };

function d(x: Date) {
  return x.toLocaleDateString("en-GB", { day: "numeric", month: "long" });
}

export default async function Plans({ searchParams }: { searchParams: Promise<{ done?: string; existing?: string; seats?: string; unavailable?: string; setup?: string; paused?: string }> }) {
  const { user, dept } = await requireTeacher();
  const sp = await searchParams;
  const [plan, usage, personal] = await Promise.all([getPlan(user.id, dept?.org.id), pageUsage(user.id, dept?.org.id), getPlan(user.id)]);
  const hasPersonal = Boolean(personal.status && !["canceled", "incomplete_expired"].includes(personal.status));
  const admin = dept ? await isDepartmentAdmin(user.id, dept.org.id) : false;
  const ready = stripeConfigured() && legalReady();
  const contract = await currentContract(user.id);
  const refundable = Boolean(contract && canWithdraw(contract));
  return (
    <>
      <PageTitle title="Plans and credits" lede={`You're on ${PLANS[plan.plan].label}.`} />
      <div className="mb-4 flex flex-col gap-3">
        {sp.done ? <Notice tone="info">We’re checking your payment. Refresh to see your confirmed plan.</Notice> : null}
        {sp.paused && personal.pausedUntil && personal.pausedUntil > new Date() ? <Notice tone="info">Pro is paused until September. You won't be charged over the summer.</Notice> : null}
        {plan.status === "past_due" ? <Notice>Payment is overdue. Check your payment method in billing.</Notice> : null}
        {sp.existing ? <Notice>A subscription or checkout is already open. Check your plan before trying again.</Notice> : null}
        {sp.seats ? <Notice>Include your team and outstanding invitations in the seat count.</Notice> : null}
        {sp.unavailable ? <Notice>Payments are unavailable. Check your plan before trying again.</Notice> : null}
        {sp.setup || !ready ? <Notice>Payments aren't set up yet. The Stripe keys and the business's legal details need to be added first.</Notice> : null}
        {personal.cancelAtPeriodEnd && personal.periodEnd ? <Notice>Pro is cancelled and stays on until {d(personal.periodEnd)}.</Notice> : null}
      </div>
      <Panel className="mb-6 grid gap-5 sm:grid-cols-2">
        {usage.department ? (
          <div>
            <div className="flex justify-between text-sm">
              <span>Your share this term</span>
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
            <p className="m-0 mt-1 text-[13px] text-text-3">Resets on Monday</p>
          </div>
        )}
        <div>
          <div className="flex justify-between text-sm">
            <span>Last 5 hours</span>
            <span className="font-semibold">
              {usage.window.used} of {usage.window.limit} used
            </span>
          </div>
          <div className="mt-1.5">
            <Meter value={usage.window.used} max={usage.window.limit} label="5-hour credits used" />
          </div>
        </div>
      </Panel>
      <div className="grid gap-4 md:grid-cols-3">
        <Panel className="flex flex-col gap-3">
          <h2 className="m-0 text-[20px] font-[680]">Free {plan.plan === "free" ? <Pill>Your plan</Pill> : null}</h2>
          <p className="m-0 text-[32px] font-[700] tracking-[-0.03em]">£0</p>
          <p className="m-0 text-text-2">{PLANS.free.weekly} credits a week, about 10 class tests.</p>
        </Panel>
        <Panel className="flex flex-col gap-3 ring-2 ring-ink">
          <h2 className="m-0 text-[20px] font-[680]">Pro {plan.plan === "pro" ? <Pill>Your plan</Pill> : null}</h2>
          <p className="m-0">
            <span className="text-[32px] font-[700] tracking-[-0.03em]">£7.99</span> <span className="text-text-3">a month</span>
          </p>
          <p className="m-0 text-text-2">{PLANS.pro.weekly} credits a week, your own templates, Classroom posting.</p>
          <div className="mt-auto">
            {hasPersonal ? (
              <div className="flex flex-col gap-2">
                {plan.plan === "school" ? <Notice>You also have a personal Pro subscription. Manage it here.</Notice> : null}
                <form action={openPortal.bind(null, "user")}>
                  <Button type="submit" variant="outline" className="w-full">
                    Card and receipts
                  </Button>
                </form>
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
            <span className="text-[32px] font-[700] tracking-[-0.03em]">£5</span> <span className="text-text-3">per teacher a month</span>
          </p>
          <p className="m-0 text-text-2">A shared pool for the department, with a fair limit for each teacher.</p>
          <div className="mt-auto">
            {plan.plan === "school" ? (
              admin ? (
                <form action={openPortal.bind(null, "organization")}>
                  <Button type="submit" variant="outline" className="w-full">
                    Manage billing
                  </Button>
                </form>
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
      <p className="mt-5 px-1 text-sm text-text-3">A quiz uses 1 credit, a class test 2, a mock paper 4 and a revision booklet 6. Remaking a question uses 1. Opening, editing and downloading is free.</p>
    </>
  );
}
