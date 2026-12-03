import { Trash2 } from "lucide-react";
import { db } from "@/lib/db";
import { getAdminEdition } from "@/server/edition";
import { removeJudgeAction, saveJudgeAction } from "@/app/actions/admin";
import { AdminTitle, Panel } from "@/components/admin/ui";

export const metadata = { title: "Judges" };

export default async function JudgesAdmin() {
  const e = await getAdminEdition();
  const list = await db.editionJudge.findMany({ where: { editionId: e.id }, include: { judge: true }, orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <AdminTitle title="Judges" sub={`CM${e.year} panel · ${list.length} judges. Judges are shared across editions — edit once, reuse every cycle.`} />
      <Panel title="Add judge" className="mb-6">
        <form action={saveJudgeAction} className="grid gap-3 p-5 md:grid-cols-[1fr_1.2fr_140px]">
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
            <form action={saveJudgeAction} className="grid gap-2 p-4 text-sm">
              <input type="hidden" name="id" value={judge.id} /><input type="hidden" name="editionId" value={e.id} />
              <div className="flex items-center gap-2"><input name="name" defaultValue={judge.name} className="input font-semibold" aria-label="Name" />{role !== "Judge" && <span className="whitespace-nowrap text-xs text-gold-deep">{role}</span>}</div>
              <div className="grid grid-cols-[1fr_120px] gap-2"><input name="title" defaultValue={judge.title} className="input" aria-label="Title" /><input name="country" defaultValue={judge.country} className="input" aria-label="Country" /></div>
              <textarea name="bio" defaultValue={judge.bioEn} rows={2} className="input" aria-label="Biography" />
              <div className="flex justify-between"><button className="btn-outline btn-sm">Save</button></div>
            </form>
            <form action={removeJudgeAction.bind(null, e.id, judge.id)} className="-mt-12 flex justify-end px-4 pb-4"><button className="btn btn-sm text-stone hover:text-chilli" aria-label={`Remove ${judge.name}`}><Trash2 size={14} /> Remove from CM{e.year}</button></form>
          </Panel>
        ))}
      </div>
    </div>
  );
}
