import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { cancelPro, pauseForSummer, undoCancel, withdrawPro } from "@/app/actions/billing";
import { Button, ButtonLink } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import { Notice } from "@/components/ui/field";
import { Popup } from "@/components/ui/popup";
import { getPlan } from "@/lib/credits";
import { canWithdraw, coolingOffEnds, currentContract, longDate } from "@/lib/contracts";
import { isOwnPlan, PLANS } from "@/lib/credits-plans";
import { OWN_PENCE, pounds } from "@/lib/legal/offer";
import { pausedNow, summerPause } from "@/lib/pause";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Cancel your plan" };

export default async function CancelPage({ searchParams }: { searchParams: Promise<{ done?: string; late?: string }> }) {
  const { user } = await requireTeacher();
  const { done, late } = await searchParams;
  const [plan, contract] = await Promise.all([getPlan(user.id), currentContract(user.id)]);
  const own = isOwnPlan(contract?.plan) ? contract.plan : isOwnPlan(plan.plan) ? plan.plan : "pro";
  const name = PLANS[own].label;
  if (contract?.withdrawnAt) {
    return (
      <Panel as="section" role="status" className="mx-auto flex max-w-[560px] flex-col gap-4 p-8">
        <h1 className="m-0 text-[30px] leading-[1.12] font-[720] tracking-[-0.03em] sm:text-[34px]">Your cancellation is recorded</h1>
        <p className="m-0 text-text-2">
          {contract.refund === "paid"
            ? `${name} has ended and your refund is on its way to the card you paid with. Banks can take a few days to show it.`
            : "You cancelled in time and we owe you a full refund. We're finishing it now and will send it within 14 days. You don't need to do anything else."}
        </p>
        <div>
          <ButtonLink href="/dashboard">Back to your classes</ButtonLink>
        </div>
      </Panel>
    );
  }
  if (!plan.status || ["canceled", "incomplete_expired"].includes(plan.status)) redirect("/plans");
  const refundable = contract && canWithdraw(contract);
  const refund = refundable ? (
    <section aria-labelledby="refund" className="flex flex-col gap-3 rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)]">
      <h2 id="refund" className="m-0 text-[17px] font-[650]">You can have a full refund</h2>
      <p className="m-0 text-sm text-text-2">Until the end of {longDate(new Date(coolingOffEnds(contract.startedAt).getTime() - 1))} you can cancel straight away and get back everything you&apos;ve paid.</p>
      <SafeForm action={withdrawPro}>
        <Button type="submit">Cancel today and get my money back</Button>
      </SafeForm>
    </section>
  ) : null;
  const pause = summerPause(plan);
  const paused = pausedNow(plan);
  const until = plan.periodEnd?.toLocaleDateString("en-GB", { day: "numeric", month: "long" }) ?? "the end of this period";
  if (done && plan.cancelAtPeriodEnd) {
    return (
      <Panel as="section" role="status" className="mx-auto flex max-w-[560px] flex-col gap-4 p-8">
        <h1 className="m-0 text-[30px] leading-[1.12] font-[720] tracking-[-0.03em] sm:text-[34px]">{name} is cancelled</h1>
        <p className="m-0 text-text-2">{paused ? "It won't start again in September." : `You keep ${name} until ${until}.`} You can keep using your saved papers after that. We&apos;ll email you to confirm.</p>
        {refund}
        <div className="flex gap-2">
          <ButtonLink href="/dashboard">Back to your classes</ButtonLink>
          <SafeForm action={undoCancel}>
            <Button type="submit" variant="ghost">
              Undo
            </Button>
          </SafeForm>
        </div>
      </Panel>
    );
  }
  return (
    <Panel as="section" className="mx-auto flex max-w-[560px] flex-col gap-5 p-8">
      <div>
        <h1 className="m-0 text-[30px] leading-[1.12] font-[720] tracking-[-0.03em] sm:text-[34px]">Cancel Setwise {name}</h1>
        <p className="m-0 mt-2 text-text-2">{paused ? `${name} is paused. If you cancel, it won't start again in September and you won't be charged again.` : `${name} stays on until ${until}. After that you move to the free plan and you won't be charged again.`}</p>
      </div>
      {late ? <Notice>{name} can only be paused from May to August, and only if a payment is due before September. Nothing has changed.</Notice> : null}
      {refund}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        <li>✓ Your papers, classes and templates stay. You can open, edit and download them on Free.</li>
        <li>✓ You'll make fewer new papers.</li>
        <li>✓ You can come back to {name} whenever you like.</li>
      </ul>
      {pause ? (
        <section aria-labelledby="pause" className="flex flex-col gap-3 rounded-2xl p-4 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.12)]">
          <h2 id="pause" className="m-0 text-[17px] font-[650]">Only need a break for the summer?</h2>
          <p className="m-0 text-sm text-text-2">
            Keep {name} until {longDate(pause.from)}, then use the free plan until {longDate(pause.until)}, when {name} comes back. You pay nothing in between. Your next payment is {pounds(contract?.pricePence ?? OWN_PENCE[own])} on {longDate(pause.next)}.
          </p>
          <SafeForm action={pauseForSummer}>
            <Button type="submit" variant="quiet" size="sm">
              Pause until September
            </Button>
          </SafeForm>
        </section>
      ) : null}
      <SafeForm action={cancelPro} className="flex flex-col gap-4">
        <Popup
          label="Why are you leaving? Optional"
          name="reason"
          defaultValue=""
          placeholder="Choose a reason"
          options={[
            { value: "too_expensive", label: "Too expensive" },
            { value: "unused", label: "Not using it enough" },
            { value: "switched_service", label: "Moving to another tool" },
            { value: "low_quality", label: "Papers needed too much fixing" },
            { value: "missing_features", label: "Missing something I need" },
            { value: "other", label: "Something else" },
          ]}
        />
        <div className="flex flex-wrap justify-end gap-2">
          <ButtonLink href="/plans" variant="ghost">
            Keep {name}
          </ButtonLink>
          <Button type="submit" variant="danger">
            Cancel {name}
          </Button>
        </div>
      </SafeForm>
    </Panel>
  );
}
