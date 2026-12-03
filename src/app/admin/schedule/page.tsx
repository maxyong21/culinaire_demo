import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { getAdminEdition } from "@/server/edition";
import { deleteScheduleAction, saveScheduleAction } from "@/app/actions/admin";
import { AdminTitle, Panel } from "@/components/admin/ui";

export const metadata = { title: "Schedule" };
const iso = (d: Date) => new Date(d.getTime() + 8 * 3600000).toISOString().slice(0, 10);
const TYPES = ["COMPETITION", "CEREMONY", "TALK", "BREAK"];

export default async function ScheduleAdmin() {
  const e = await getAdminEdition();
  const items = await db.scheduleItem.findMany({ where: { editionId: e.id }, orderBy: [{ day: "asc" }, { startTime: "asc" }] });
  const Row = ({ it }: { it?: (typeof items)[number] }) => (
    <form action={saveScheduleAction} className="grid flex-1 grid-cols-[130px_80px_80px_1fr_160px_130px_auto] gap-2">
      {it ? <input type="hidden" name="id" value={it.id} /> : <input type="hidden" name="editionId" value={e.id} />}
      <input name="day" type="date" required defaultValue={it ? iso(it.day) : iso(e.startDate)} className="input py-1.5!" aria-label="Day" />
      <input name="startTime" required defaultValue={it?.startTime ?? "09:00"} className="input py-1.5!" aria-label="Start" />
      <input name="endTime" required defaultValue={it?.endTime ?? "10:00"} className="input py-1.5!" aria-label="End" />
      <input name="titleEn" required defaultValue={it?.titleEn} placeholder="Title" className="input py-1.5!" aria-label="Title" />
      <input name="location" required defaultValue={it?.location} placeholder="Location" className="input py-1.5!" aria-label="Location" />
      <select name="type" defaultValue={it?.type ?? "COMPETITION"} className="input py-1.5!" aria-label="Type">{TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      <button className={it ? "btn-outline btn-sm" : "btn-dark btn-sm"}>{it ? "Save" : "Add"}</button>
    </form>
  );
  return (
    <div>
      <AdminTitle title="Schedule" sub={`CM${e.year} programme · ${items.length} items`} />
      <Panel>
        <div className="overflow-x-auto">
          <div className="min-w-[1000px]">
            <ul className="divide-y divide-sand">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-2 px-4 py-2">
                  <Row it={it} />
                  <form action={deleteScheduleAction.bind(null, it.id)}><button className="p-2 text-stone hover:text-chilli" aria-label="Delete"><Trash2 size={15} /></button></form>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 border-t border-dashed border-sand bg-cream/30 px-4 py-3"><Row /><span className="w-[31px]" /></div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
