"use client";
import { Trash2 } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { sortBy } from "@/lib/demo/queries";
import { deleteCommittee, saveCommittee } from "@/lib/demo/actions";
import { AdminTitle, Panel } from "@/components/admin/ui";

export default function CommitteeAdmin() {
  const { db, adminEd: e } = useApp();
  const list = sortBy(db.committee.filter((m) => m.editionId === e.id), (m) => m.sortOrder);
  return (
    <div>
      <AdminTitle title="Organising committee" sub={`CM${e.year} · ${list.length} members`} />
      <Panel>
        <ul className="divide-y divide-line">
          {list.map((m) => (
            <li key={m.id} className="flex items-center gap-2 px-4 py-2">
              <form action={(fd) => { const f = fdo(fd); saveCommittee(e.id, { id: f.id || undefined, name: f.name, position: f.position, organisation: f.organisation }); }} className="grid flex-1 grid-cols-[1fr_1fr_1.2fr_auto] gap-2">
                <input type="hidden" name="id" value={m.id} />
                <input name="name" defaultValue={m.name} className="input py-1.5!" aria-label="Name" />
                <input name="position" defaultValue={m.position} className="input py-1.5!" aria-label="Position" />
                <input name="organisation" defaultValue={m.organisation} className="input py-1.5!" aria-label="Organisation" />
                <button className="btn-outline btn-sm">Save</button>
              </form>
              <form action={() => deleteCommittee(m.id)}><button className="p-2 text-stone hover:text-chilli" aria-label={`Delete ${m.name}`}><Trash2 size={15} /></button></form>
            </li>
          ))}
        </ul>
        <form action={(fd) => { const f = fdo(fd); saveCommittee(e.id, { id: f.id || undefined, name: f.name, position: f.position, organisation: f.organisation }); }} className="grid grid-cols-[1fr_1fr_1.2fr_auto] gap-2 border-t border-dashed border-line bg-cream/30 px-4 py-3">
          <input type="hidden" name="editionId" value={e.id} />
          <input name="name" required placeholder="Name" className="input py-1.5!" aria-label="New member name" />
          <input name="position" required placeholder="Position" className="input py-1.5!" aria-label="Position" />
          <input name="organisation" placeholder="Organisation" className="input py-1.5!" aria-label="Organisation" />
          <button className="btn-dark btn-sm">Add</button>
        </form>
      </Panel>
    </div>
  );
}
