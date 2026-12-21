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
        <h2 className="m-0 text-[19px] font-[650] text-text">Who we are</h2>
        <p className="m-0">Setwise is run by [SOLICITOR: legal name, company number and registered address]. By using Setwise you agree to these terms.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Using Setwise</h2>
        <p className="m-0">
          Setwise makes practice material for teachers. AI writes the papers, so they can contain mistakes. Check every paper and mark scheme before you use it with
          pupils. Papers are not official CCEA material and are not endorsed by CCEA.
        </p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Your account</h2>
        <p className="m-0">Accounts are for teachers and school staff. Keep your sign-in to yourself and tell us if you think someone else has used it.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Your papers</h2>
        <p className="m-0">
          You can use, change, print and share the papers you make for teaching, in your school and with your pupils, including posting them to Google Classroom.
          Please don't sell them or publish them as a collection. [SOLICITOR: confirm licence wording and ownership.]
        </p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Plans and cancelling</h2>
        <p className="m-0">
          Paid plans renew each month until you cancel. You can cancel from Plans in two clicks and keep your plan until the end of the month you've paid for.
          Stripe emails a receipt for every payment. School plans are charged per teacher, and a department can't have more teachers than the seats it pays for.
          [SOLICITOR: check against the UK subscription contract rules and their start date.]
        </p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Fair use</h2>
        <p className="m-0">Allowances reset every 5 hours and every week so the service stays fast for everyone. Please don't share your account or try to get around limits.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Changes and ending</h2>
        <p className="m-0">We may change Setwise or these terms, and we'll email you before any change that affects a paid plan. You can close your account at any time from Settings.</p>
        <h2 className="m-0 text-[19px] font-[650] text-text">Liability and law</h2>
        <p className="m-0">[SOLICITOR: limitation of liability, consumer rights wording, and governing law and courts (Northern Ireland).]</p>
      </Panel>
    </main>
  );
}
