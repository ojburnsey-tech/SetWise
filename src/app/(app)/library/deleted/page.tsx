import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { BIN_DAYS, daysLeft, inBin } from "@/lib/papers/bin";
import { printTitle } from "@/lib/papers/code";
import { paperHeading } from "@/lib/papers/summary";
import { KIND_LABEL } from "@/lib/papers/types";
import { requireTeacher } from "@/lib/session";
import { DeletedPapers } from "./deleted-papers";

export const metadata: Metadata = { title: "Recently deleted" };

export default async function Deleted() {
  const { user } = await requireTeacher();
  const rows = await inBin(user.id);
  return (
    <div className="mx-auto max-w-[760px]">
      <PageHead title="Recently deleted" back={{ href: "/library", label: "All papers" }} lede={`Papers stay here for ${BIN_DAYS} days. After that they're removed for good.`} />
      <DeletedPapers papers={rows.map((row) => ({
        id: row.id,
        title: printTitle(row.title, row.variant),
        detail: `${KIND_LABEL[row.request.kind]}, ${paperHeading(row.request)}`,
        days: daysLeft(row.deletedAt ?? new Date()),
      }))} />
    </div>
  );
}
