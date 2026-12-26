import type { Metadata } from "next";
import { HomeStage, type HomeSection } from "@/components/home/home-stage";
import type { RailPaper } from "@/components/home/paper-rail";
import { classColours, NO_CLASS_COLOUR, shortClassName } from "@/lib/class-colours";
import { getSubject, unitsForLevel } from "@/lib/curriculum";
import { unitTitle } from "@/lib/curriculum/levels";
import { pageUsage } from "@/lib/credits";
import { paperHeading, paperMeta, paperNote } from "@/lib/papers/summary";
import { homePapers, listClasses } from "@/lib/queries";
import { requireTeacher } from "@/lib/session";
import { builtInTemplate } from "@/lib/templates";

export const metadata: Metadata = { title: "Your classes" };

const SHOWN = 12;

export default async function Dashboard({ searchParams }: { searchParams: Promise<{ class?: string }> }) {
  const { user, dept } = await requireTeacher();
  const start = (await searchParams).class ?? null;
  const [classes, usage] = await Promise.all([listClasses(user.id), pageUsage(user.id, dept?.org.id)]);
  const papers = await homePapers(user.id, classes.map((c) => c.id));
  const colours = classColours(classes);
  const month = new Date().getUTCMonth();
  const shelf = (classId: string | null) => {
    const all = papers.filter((p) => p.classId === classId);
    return {
      more: all.length > SHOWN,
      papers: all.slice(0, SHOWN).map((p): RailPaper => ({
        id: p.id,
        title: p.variant === "A" ? p.title : `${p.title}, version ${p.variant}`,
        heading: paperHeading(p.request),
        meta: paperMeta(p),
        note: paperNote(p.status),
        accent: builtInTemplate(p.templateId)?.accent ?? null,
        preview: p.preview,
      })),
    };
  };
  const sections: HomeSection[] = classes.map((c) => ({
    id: c.id,
    classId: c.id,
    tab: shortClassName(c.name),
    name: c.name,
    lead: c.nextAssessment,
    detail: [c.pupils ? `${c.pupils} pupils` : null, `${c.level} ${getSubject(c.subject)?.name ?? ""}`.trim()].filter(Boolean).join(", "),
    colour: colours.get(c.id)!,
    units: unitsForLevel(c.subject, c.level).map((u) => ({ title: unitTitle(u), topics: u.topics })),
    taught: c.topicsCovered,
    ...shelf(c.id),
  }));
  const loose = shelf(null);
  if (!classes.length || loose.papers.length) {
    sections.push({
      id: "other",
      classId: null,
      tab: classes.length ? "Other papers" : "Your papers",
      name: classes.length ? "Other papers" : "Your papers",
      lead: null,
      detail: classes.length ? "Papers you made without choosing a class" : "Add your first class so SetAndMark knows what they've covered.",
      colour: NO_CLASS_COLOUR,
      units: [],
      taught: [],
      ...loose,
    });
  }
  return <HomeStage sections={sections} start={start} credits={usage.remaining} newYear={month === 7 || month === 8} firstRun={!classes.length} />;
}
