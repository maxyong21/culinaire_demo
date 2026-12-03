"use client";
import { Trash2 } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { deleteSchedule, saveSchedule } from "@/lib/demo/actions";
import { AdminTitle, Panel } from "@/components/admin/ui";

const iso = (d: string) => new Date(new Date(d).getTime() + 8 * 3600000).toISOString().slice(0, 10);
const TYPES = ["COMPETITION", "CEREMONY", "TALK", "BREAK"];

export default function ScheduleAdmin() {
  const { db, adminEd: e } = useApp();
  const items = sortBy(db.schedule.filter((s) => s.editionId === e.id), (s) => s.day + s.startTime);
  const Row = ({ it }: { it?: (typeof items)[number] }) => (
    <form key={it ? it.id + it.titleEn + it.startTime : "new"} action={(fd) => { const f = fdo(fd); saveSchedule(e.id, { id: f.id || undefined, day: f.day, startTime: f.startTime, endTime: f.endTime, titleEn: f.titleEn, location: f.location, type: f.type }); }} className="grid flex-1 grid-cols-[130px_80px_80px_1fr_160px_130px_auto] gap-2">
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
            <ul className="divide-y divide-line">
              {items.map((it) => (
                <li key={it.id} className="flex items-center gap-2 px-4 py-2">
                  <Row it={it} />
                  <form action={() => deleteSchedule(it.id)}><button className="p-2 text-stone hover:text-chilli" aria-label="Delete"><Trash2 size={15} /></button></form>
                </li>
              ))}
            </ul>
            <div className="flex items-center gap-2 border-t border-dashed border-line bg-cream/30 px-4 py-3"><Row /><span className="w-[31px]" /></div>
          </div>
        </div>
      </Panel>
    </div>
  );
}
