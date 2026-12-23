import Link from "next/link";
import { notFound } from "next/navigation";
import { Button } from "@/components/ui/button";
import { inputClass } from "@/components/ui/field";
import { PageTitle } from "@/components/ui/panel";
import { requireTeacher } from "@/lib/session";
import { starterFor, starterOptions } from "@/lib/starters";
import { starterRevision } from "@/lib/starters/revision";
import { StarterQuiz } from "./quiz";

export const metadata = { title: "10-minute quiz" };

export default async function Quiz({ searchParams }: { searchParams: Promise<{ course?: string }> }) {
  const { profile } = await requireTeacher();
  const { course } = await searchParams;
  const options = starterOptions();
  const mine = options.filter(o => profile.subjects.includes(o.value));
  const others = options.filter(o => !profile.subjects.includes(o.value));
  const groups = [{ label: "Your subjects", entries: mine }, { label: "Other subjects", entries: others }];
  const key = course ?? mine[0]?.value ?? others[0]?.value;
  const set = typeof key === "string" && starterFor(key);
  if (!set) notFound();
  return (
    <div className="mx-auto max-w-5xl">
      <Link href="/library" className="mb-3 inline-block font-semibold underline underline-offset-4">Back to library</Link>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1">
        <PageTitle title="10-minute quiz" lede="Five questions from memory. No writer credits needed." />
        <form method="get" action="/library/starter" className="mb-5 flex w-full items-end gap-2 sm:max-w-sm">
          <label className="min-w-0 flex-1 text-sm font-semibold">
            Subject and level
            <select className={inputClass + " mt-1 pr-8 font-normal"} name="course" defaultValue={set.key}>
              {groups.map(({ label, entries }) =>
                entries.length > 0 && (
                  <optgroup key={label} label={label}>
                    {entries.map(entry => <option key={entry.value} value={entry.value}>{entry.label}</option>)}
                  </optgroup>
                ))}
            </select>
          </label>
          <Button variant="outline" type="submit">Open set</Button>
        </form>
      </div>
      <StarterQuiz key={set.key} set={set} version={starterRevision(set)} />
    </div>
  );
}
