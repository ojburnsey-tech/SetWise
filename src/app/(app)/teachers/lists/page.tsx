import type { Metadata } from "next";
import { PageHead } from "@/components/app/page-head";
import { Back } from "@/components/network/parts";
import { ListForm, Quick } from "@/components/network/forms";
import { Panel } from "@/components/ui/panel";
import { requireNetwork } from "@/lib/network/access";
import { myLists, myPeople } from "@/lib/network/people";
import { requireTeacher } from "@/lib/session";

export const metadata: Metadata = { title: "Lists" };

export default async function Lists() {
  const { user } = await requireTeacher();
  requireNetwork();
  const [lists, { connected }] = await Promise.all([myLists(user.id), myPeople(user.id)]);
  const people = connected.map(({ id, name }) => ({ id, name }));
  return (
    <div className="max-w-2xl">
      <Back />
      <PageHead title="Lists" lede="Only you can see your lists. Teachers aren't told they're on one." />
      <div className="flex flex-col gap-5">
        {lists.map((list) => (
          <Panel key={list.id}>
            <h2 className="m-0 text-[19px] font-[650] break-words">{list.name}</h2>
            <p className="m-0 text-sm text-text-3">{list.members.length} {list.members.length === 1 ? "teacher" : "teachers"}</p>
            <details className="mt-2">
              <summary className="w-fit cursor-pointer py-2 font-semibold text-ink">Edit</summary>
              <div className="flex flex-col gap-4 pt-2">
                <ListForm list={list} people={people} />
                <Quick kind="removeList" id={list.id} label="Delete list" about={list.name} variant="danger" confirm="This deletes the list. You stay connected to everyone on it." />
              </div>
            </details>
          </Panel>
        ))}
        <Panel>
          <h2 className="m-0 mb-3 text-[19px] font-[650]">New list</h2>
          {people.length ? <ListForm key={lists.length} people={people} /> : <p className="m-0 text-text-2">Connect with a teacher first, then you can add them to a list.</p>}
        </Panel>
      </div>
    </div>
  );
}
