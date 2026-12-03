import { db } from "@/lib/db";
import { getAdminEdition, slotUsage } from "@/server/edition";
import { createClassAction, updateClassAction } from "@/app/actions/admin";
import { AdminTitle, Panel } from "@/components/admin/ui";

export const metadata = { title: "Categories & classes" };

export default async function ClassesAdmin() {
  const e = await getAdminEdition();
  const [cats, usage] = await Promise.all([
    db.category.findMany({ where: { editionId: e.id }, orderBy: { sortOrder: "asc" }, include: { classes: { orderBy: { sortOrder: "asc" } } } }),
    slotUsage(e.id),
  ]);
  return (
    <div>
      <AdminTitle title="Categories & classes" sub={`CM${e.year} · edit fees, slot limits and availability. Changes go live immediately.`} />
      <div className="space-y-6">
        {cats.map((c) => (
          <Panel key={c.id} title={`${c.code} · ${c.nameEn} (${c.classes.length})`}>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[860px] text-sm">
                <thead className="border-b border-line text-left text-[10px] uppercase tracking-[0.16em] text-stone"><tr><th colSpan={9} className="p-0 font-semibold"><div className="grid grid-cols-[70px_1fr_100px_110px_70px_70px_60px_50px_70px] gap-2 px-4 py-2"><span>Code</span><span>Name</span><span>Member RM</span><span>Non-mem. RM</span><span>Slots</span><span>Max/org</span><span>Used</span><span>Open</span><span /></div></th></tr></thead>
                <tbody className="divide-y divide-line">
                  {c.classes.map((k) => (
                    <tr key={k.id}>
                      <td colSpan={9} className="p-0">
                        <form action={updateClassAction.bind(null, k.id)} className="grid grid-cols-[70px_1fr_100px_110px_70px_70px_60px_50px_70px] items-center gap-2 px-4 py-2">
                          <span className="font-mono text-xs text-gold-deep">{k.code}</span>
                          <input name="nameEn" defaultValue={k.nameEn} className="input py-1.5!" aria-label={`${k.code} name`} />
                          <input name="feeMember" type="number" step="1" defaultValue={k.feeMember / 100} className="input py-1.5!" aria-label="Member fee" />
                          <input name="feeNonMember" type="number" step="1" defaultValue={k.feeNonMember / 100} className="input py-1.5!" aria-label="Non-member fee" />
                          <input name="slotLimit" type="number" defaultValue={k.slotLimit} className="input py-1.5!" aria-label="Slot limit" />
                          <input name="maxEntriesPerOrg" type="number" defaultValue={k.maxEntriesPerOrg ?? ""} className="input py-1.5!" aria-label="Max per organisation" />
                          <span className={`text-xs tabular-nums ${(usage[k.id] ?? 0) >= k.slotLimit ? "font-semibold text-chilli" : "text-stone"}`}>{usage[k.id] ?? 0}</span>
                          <input name="isOpen" type="checkbox" defaultChecked={k.isOpen} className="h-4 w-4 accent-ink" aria-label="Open for registration" />
                          <button className="btn-outline btn-sm">Save</button>
                        </form>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <form action={createClassAction} className="flex flex-wrap items-end gap-2 border-t border-dashed border-line bg-cream/30 px-4 py-3 text-xs">
              <input type="hidden" name="categoryId" value={c.id} />
              <span className="self-center font-semibold text-stone">+ New class</span>
              <input name="code" placeholder={`${c.code}-0${c.classes.length + 1}`} className="input w-24! py-1.5!" aria-label="Code" />
              <input name="nameEn" required placeholder="Class name" className="input w-56! py-1.5!" aria-label="Class name" />
              <input name="feeMember" type="number" required placeholder="Member RM" className="input w-28! py-1.5!" aria-label="Member fee" />
              <input name="feeNonMember" type="number" required placeholder="Non-member RM" className="input w-32! py-1.5!" aria-label="Non-member fee" />
              <input name="slotLimit" type="number" placeholder="Slots" className="input w-20! py-1.5!" aria-label="Slots" />
              <label className="flex items-center gap-1 self-center"><input type="checkbox" name="team" className="accent-ink" /> Team</label>
              <button className="btn-dark btn-sm">Add</button>
            </form>
          </Panel>
        ))}
        {!cats.length && <p className="text-stone">No categories in this edition yet. Clone an edition to start from a template.</p>}
      </div>
    </div>
  );
}
