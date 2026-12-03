"use client";
import { Trash2 } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { judgesOf } from "@/lib/demo/queries";
import { removeJudge, saveJudge } from "@/lib/demo/actions";
import { AdminTitle, Panel } from "@/components/admin/ui";

export default function JudgesAdmin() {
  const { db, adminEd: e } = useApp();
  const list = judgesOf(db, e.id);
  return (
    <div>
      <AdminTitle title="Judges" sub={`CM${e.year} panel · ${list.length} judges. Judges are shared across editions — edit once, reuse every cycle.`} />
      <Panel title="Add judge" className="mb-6">
        <form action={(fd) => { const f = fdo(fd); saveJudge(e.id, { name: f.name, title: f.title, country: f.country, bio: f.bio }); }} className="grid gap-3 p-5 md:grid-cols-[1fr_1.2fr_140px]">
          <input type="hidden" name="editionId" value={e.id} />
          <input name="name" required placeholder="Name (e.g. Chef Jane Tan)" className="input" aria-label="Name" />
          <input name="title" required placeholder="Title / credentials" className="input" aria-label="Title" />
          <input name="country" required placeholder="Country" className="input" aria-label="Country" />
          <textarea name="bio" required placeholder="Short biography" rows={2} className="input md:col-span-2" aria-label="Biography" />
          <button className="btn-dark">Add to CM{e.year}</button>
        </form>
      </Panel>
      <div className="grid gap-4 md:grid-cols-2">
        {list.map(({ judge, role }) => (
          <Panel key={judge.id}>
            <form action={(fd) => { const f = fdo(fd); saveJudge(e.id, { id: f.id, name: f.name, title: f.title, country: f.country, bio: f.bio }); }} className="grid gap-2.5 p-5 text-sm">
              <input type="hidden" name="id" value={judge.id} /><input type="hidden" name="editionId" value={e.id} />
              <div className="flex items-center gap-2"><input name="name" defaultValue={judge.name} className="input font-semibold" aria-label="Name" />{role !== "Judge" && <span className="tag whitespace-nowrap bg-gold/10 text-gold-deep ring-gold/35">{role}</span>}</div>
              <div className="grid grid-cols-[1fr_120px] gap-2"><input name="title" defaultValue={judge.title} className="input" aria-label="Title" /><input name="country" defaultValue={judge.country} className="input" aria-label="Country" /></div>
              <textarea name="bio" defaultValue={judge.bioEn} rows={2} className="input" aria-label="Biography" />
              <div><button className="btn-outline btn-sm">Save</button></div>
            </form>
            <div className="flex justify-end border-t border-line px-5 py-2.5">
              <form action={() => removeJudge(e.id, judge.id)}><button className="btn btn-sm text-stone hover:text-chilli" aria-label={`Remove ${judge.name}`}><Trash2 size={13} /> Remove from CM{e.year}</button></form>
            </div>
          </Panel>
        ))}
      </div>
    </div>
  );
}
