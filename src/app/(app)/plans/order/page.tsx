import { SafeForm } from "@/components/ui/action-form";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { startCheckout } from "@/app/actions/billing";
import { Button, ButtonLink } from "@/components/ui/button";
import { Check, Field, Input, Notice } from "@/components/ui/field";
import { Panel } from "@/components/ui/panel";
import { isOwnPlan, PLANS } from "@/lib/credits-plans";
import { keyInformation, OWN_PENCE, planDescription, pounds, SEAT_PENCE } from "@/lib/legal/offer";
import { priceFor } from "@/lib/plan-prices";
import { salesOpen } from "@/lib/ops/sales";
import { isDepartmentAdmin, requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Check your order" };

const link = (href: string, text: string) => <a href={href} target="_blank" rel="noreferrer">{text}<span className="sr-only"> (opens in a new tab)</span></a>;

export default async function OrderPage({ searchParams }: { searchParams: Promise<{ plan?: string; seats?: string; agree?: string }> }) {
  const { user, dept } = await requireTeacher();
  const { plan, seats, agree } = await searchParams;
  if (!isOwnPlan(plan) && plan !== "school") redirect("/plans");
  if (!salesOpen() || !priceFor(plan)) redirect("/plans?setup=1");
  const own = plan === "school" ? null : plan;
  const school = !own;
  if (school && (!dept || !(await isDepartmentAdmin(user.id, dept.org.id)))) redirect("/department");
  const places = Math.min(200, Math.max(1, Math.trunc(Number(seats)) || 5));
  const details: [string, string][] = own
    ? keyInformation(own)
    : [
        ["What you pay", `${pounds(SEAT_PENCE)} for each teacher place, today and every month, including any VAT.`],
        ["How long it lasts", "The plan carries on until the school ends it. There is no minimum term."],
        ["How to end it", "A department admin can end it at any time from Plans, under Manage billing. It then runs to the end of the month already paid for."],
        ["Who it's for", "Schools, colleges and other organisations. If you're paying for yourself, choose Pro or Tutor."],
      ];
  return (
    <Panel as="section" className="mx-auto flex max-w-[640px] flex-col gap-5 p-7 sm:p-8">
      <div>
        <h1 className="m-0 text-[30px] leading-[1.12] font-[720] tracking-[-0.03em] sm:text-[34px]">Setwise {PLANS[plan].label}</h1>
        <p className="m-0 mt-2 text-text-2">{own ? planDescription(own) : `For ${dept!.org.name}. A shared pool of credits, a shared library and controls for admins.`}</p>
      </div>
      {agree ? <Notice tone="danger">Tick the box to agree before you continue.</Notice> : null}
      <section aria-labelledby="key" className="rounded-2xl p-5 shadow-[inset_0_0_0_1px_rgb(21_23_28/0.14)]">
        <h2 id="key" className="m-0 text-[18px] font-[650]">Key information</h2>
        <dl className="m-0 mt-3 grid gap-3">
          {details.map(([label, text]) => (
            <div key={label}>
              <dt className="font-semibold">{label}</dt>
              <dd className="m-0 text-text-2">{text}</dd>
            </div>
          ))}
        </dl>
      </section>
      <SafeForm action={startCheckout} className="flex flex-col gap-4">
        <input type="hidden" name="plan" value={plan} />
        {school ? (
          <Field label="Teacher places" hint="(count open invitations too)" htmlFor="seats">
            <Input id="seats" name="seats" type="number" min={1} max={200} defaultValue={places} required className="max-w-32" />
          </Field>
        ) : null}
        <Check
          name="agree"
          required
          label={school ? (
            <>I&apos;m buying for the school and have authority to do so. The school agrees to the {link("/school-terms", "School terms")} and the {link("/school-data-agreement", "school data agreement")}.</>
          ) : (
            <>I&apos;ve read the key information and agree to the {link("/terms", "terms of use")}. The full details of my right to cancel are on the {link("/cancelling", "cancelling page")}.</>
          )}
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button type="submit" size="lg">{own ? `Continue to pay ${pounds(OWN_PENCE[own])} a month` : "Continue to payment"}</Button>
          <ButtonLink href="/plans" variant="ghost">Go back</ButtonLink>
        </div>
        <p className="m-0 text-sm text-text-3">You pay by card on Stripe&apos;s secure page. Nothing is charged until you confirm there.</p>
      </SafeForm>
    </Panel>
  );
}
