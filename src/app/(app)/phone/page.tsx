import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { pushKeys } from "@/lib/phone/push";
import { requireTeacher } from "@/lib/session";
import { SITE } from "@/lib/site";
import { PhoneSetup } from "./setup";

export const metadata: Metadata = { title: "On your phone" };

export default async function Phone() {
  await requireTeacher();
  return (
    <div className="max-w-3xl">
      <PageHead back={{ href: "/settings", label: "Settings" }} title={`${SITE.name} on your phone`} lede="Add it to your home screen and it opens like any other app, full screen, with your papers saved for when there's no signal." />
      <PhoneSetup name={SITE.name} pushKey={pushKeys()?.publicKey ?? null} />
    </div>
  );
}
