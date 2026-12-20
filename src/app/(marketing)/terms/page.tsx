import { Panel, PageTitle } from "@/components/ui/panel";
import { SITE, pageMeta } from "@/lib/site";

export const metadata = pageMeta(
  "/terms",
  "Terms of use",
  "The terms for using Setwise: checking papers before use, who owns the papers you make, plans, cancelling and fair use.",
);

export default function Terms() {
  return (
    <main className="pt-14">
      <PageTitle title="Terms of use" lede="Draft for review by a solicitor before launch." />
      <p className="-mt-3 mb-5 px-1 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      <Panel className="flex max-w-3xl flex-col gap-4 text-text-2">
        <h2 className="m-0 text-[19px] font-[650] text-text">Using Setwise</h2>
        <p className="m-0">Setwise makes practice material for teachers. You should check every paper before you use it with pupils. Papers are not official CCEA material and are not endorsed by CCEA.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Your papers</h2>
        <p className="m-0">You can use, change and share the papers you make for teaching, in your school and with your pupils. [Solicitor to confirm licence wording.]</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Plans and cancelling</h2>
        <p className="m-0">Paid plans renew until you cancel. You can cancel from Plans in two clicks, and you keep your plan until the end of the period you've paid for. We'll remind you before each yearly renewal. [Check against UK subscription rules before launch.]</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Fair use</h2>
        <p className="m-0">Allowances reset every 5 hours and every week so the service stays fast for everyone. Please don't share your account or try to get around limits.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Liability</h2>
        <p className="m-0">[Solicitor to draft limitation of liability, governing law (Northern Ireland) and contact details.]</p>
      </Panel>
    </main>
  );
}
