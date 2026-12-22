import { Panel, PageTitle } from "@/components/ui/panel";
import { PROCESSORS } from "@/lib/processors";
import { SITE, pageMeta, supportEmail } from "@/lib/site";

export const metadata = pageMeta(
  "/privacy",
  "Privacy notice",
  "What Setwise collects, why, who it is shared with and how long it is kept. Setwise never asks for pupils' names and does not train AI on your papers.",
);

export default function Privacy() {
  const email = supportEmail();
  return (
    <main className="pt-14">
      <PageTitle title="Privacy notice" lede="Draft for review by a solicitor before launch." />
      <p className="-mt-3 mb-5 px-1 text-sm text-text-3">Last updated {SITE.updatedLabel}</p>
      <Panel className="flex max-w-3xl flex-col gap-4 text-text-2">
        <h2 className="m-0 text-[19px] font-[650] text-text">Who we are</h2>
        <p className="m-0">
          Setwise is run by [SOLICITOR: legal name, company number and registered address]. We are the data controller for the personal data described here and are
          registered with the Information Commissioner's Office, registration number [SOLICITOR: ICO number].{" "}
          {email ? (
            <>
              Contact us at <a href={`mailto:${email}`}>{email}</a>.
            </>
          ) : null}
        </p>

        <h2 className="m-0 text-[19px] font-[650] text-text">What we collect</h2>
        <ul className="m-0 grid list-disc gap-1.5 pl-5">
          <li>Your name, title, email address and the subjects you teach.</li>
          <li>Your classes: year group, level, pupil count and topics covered. We never ask for pupils' names or any other pupil data.</li>
          <li>The papers you make, edit and share, and any problems you report with a question.</li>
          <li>Your department, if you join one: its name, school name, crest and members.</li>
          <li>Payment records. Card details are held by Stripe, not by us.</li>
          <li>Technical data needed to keep the service secure, such as IP address and browser, held in sign-in records for up to 30 days.</li>
        </ul>

        <h2 className="m-0 text-[19px] font-[650] text-text">Why we use it, and our lawful basis</h2>
        <ul className="m-0 grid list-disc gap-1.5 pl-5">
          <li>To run your account, make your papers and take payment: performing our contract with you.</li>
          <li>To keep the service secure and prevent abuse, such as limiting how many sign-in links are sent: our legitimate interests.</li>
          <li>To keep payment records: our legal obligations under UK tax law.</li>
          <li>To email you when a paper is ready or a subject you asked about launches: performing our contract, and you can turn these off in Settings.</li>
        </ul>
        <p className="m-0">[SOLICITOR: confirm lawful bases.] We don't sell your data and we don't use it for advertising.</p>

        <h2 className="m-0 text-[19px] font-[650] text-text">AI and your papers</h2>
        <p className="m-0">
          Papers are written by Anthropic's Claude models through Anthropic's commercial API. Anthropic doesn't train its models on data sent through
          that API by default. We send only your paper choices, such as unit, topics and length, and the paper text. We never send pupil data, because we don't
          have any.
        </p>

        <h2 className="m-0 text-[19px] font-[650] text-text">Who we share it with</h2>
        <p className="m-0">These companies process data for us under contracts that require them to protect it. Some are in the United States; transfers rely on the UK–US data bridge or the UK's standard contract clauses. [SOLICITOR: confirm transfer mechanism for each.]</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-line text-text-3">
                <th scope="col" className="py-2 pr-3 font-semibold">Company</th>
                <th scope="col" className="py-2 pr-3 font-semibold">What for</th>
                <th scope="col" className="py-2 pr-3 font-semibold">Data</th>
                <th scope="col" className="py-2 font-semibold">Where</th>
              </tr>
            </thead>
            <tbody>
              {PROCESSORS.map((p) => (
                <tr key={p.name} className="border-b border-line align-top">
                  <td className="py-2 pr-3 font-semibold text-text">{p.name}</td>
                  <td className="py-2 pr-3">{p.purpose}</td>
                  <td className="py-2 pr-3">{p.data}</td>
                  <td className="py-2">{p.location}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h2 className="m-0 text-[19px] font-[650] text-text">Cookies</h2>
        <p className="m-0">
          We use one essential cookie to keep you signed in, plus short-lived cookies during Google or Microsoft sign-in. We don't use advertising or tracking
          cookies. If we count visits, we use Plausible, which sets no cookies, so you won't see a cookie banner.
        </p>

        <h2 className="m-0 text-[19px] font-[650] text-text">How long we keep it</h2>
        <p className="m-0">
          Papers and classes until you delete them or close your account. Payment records for six years, as UK tax law requires. When you close your account we
          delete your data straight away, and it leaves our backups within 30 days.
        </p>

        <h2 className="m-0 text-[19px] font-[650] text-text">Your rights</h2>
        <p className="m-0">
          You can download everything or delete your account from Settings at any time. You can also ask us to correct your data, restrict or object to how we
          use it, or explain what we hold. If you're unhappy with how we handle your data, you can complain to the Information Commissioner's Office at
          ico.org.uk.
        </p>

        <h2 className="m-0 text-[19px] font-[650] text-text">Schools</h2>
        <p className="m-0">Schools on the School plan can ask us for a data processing agreement before they buy.</p>
      </Panel>
    </main>
  );
}
