import { buttonClass } from "@/components/ui/button";
import { Panel } from "@/components/ui/panel";
import type { Subject } from "@/lib/curriculum";
import { sampleFile, samplesFor } from "@/lib/public-samples";

export function PublicSamples({ subject }: { subject: Subject }) {
  const samples = samplesFor(subject);
  if (!samples.length) return null;
  return (
    <section aria-labelledby="free-practice" className="mb-9 scroll-mt-24">
      <h2 id="free-practice" className="tracking-display px-1 text-[26px] leading-tight font-[680]">
        {samples.length === 1 ? "Free classroom sample" : "Free AS and A2 samples"}
      </h2>
      <p className="mt-1 mb-4 px-1 text-text-2">Try the questions here or print a copy for your class. No sign-in needed.</p>
      {samples.length > 1 ? (
        <nav aria-label="Jump to a sample" className="mb-4 flex gap-5 px-1 text-sm font-semibold lg:hidden">
          {samples.map(sample => <a key={sample.level} href={"#sample-" + sample.level} className="py-2 underline underline-offset-4">{sample.level} questions</a>)}
        </nav>
      ) : null}
      <div className={samples.length === 1 ? "max-w-3xl" : "grid items-start gap-4 lg:grid-cols-2"}>
        {samples.map(sample => (
          <Panel as="article" id={"sample-" + sample.level} key={sample.level} aria-labelledby={sample.slug} className="min-w-0 scroll-mt-24 max-sm:p-5">
            <p className="m-0 text-sm font-semibold text-ink">{sample.unit} · <span lang={sample.questionLanguage}>{sample.topic}</span></p>
            <h3 id={sample.slug} lang={sample.questionLanguage} className="mt-1 text-[22px] leading-tight font-[680]">{sample.title}</h3>
            <p className="my-4 border-l-2 border-ink bg-ink-soft px-4 py-3 text-[16px]" lang={sample.language}>{sample.context}</p>
            <ol lang={sample.questionLanguage} className="my-4 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-ink">
              {sample.questions.map(([q]) => <li key={q} className="pl-1">{q}</li>)}
            </ol>
            <a href={"/samples/" + sampleFile(sample, "questions")} download className={buttonClass("outline", "md")} aria-label={`Pupil questions (PDF) for ${sample.course}`}>
              Pupil questions (PDF)
            </a>
            <details className="mt-4 border-t border-line pt-2">
              <summary className="cursor-pointer py-2.5 font-semibold text-ink">Show suggested answers<span className="sr-only"> for {sample.course}</span></summary>
              <ol lang={sample.questionLanguage} className="mb-4 list-decimal space-y-2 pl-5 marker:font-semibold marker:text-ink">
                {sample.questions.map(([q, a]) => <li key={q} className="pl-1">{a}</li>)}
              </ol>
              <h4 className="text-sm font-semibold">Follow up in class</h4>
              <p className="mt-1 mb-4 text-text-2">{sample.followUp}</p>
              <a href={"/samples/" + sampleFile(sample, "answers")} download className={buttonClass("quiet", "md")} aria-label={`Teacher answers (PDF) for ${sample.course}`}>
                Teacher answers (PDF)
              </a>
            </details>
          </Panel>
        ))}
      </div>
    </section>
  );
}
