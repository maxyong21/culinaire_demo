import { db } from "@/lib/db";
import { requireUser } from "@/lib/auth";
import { deleteParticipantAction } from "@/app/actions/shop";
import { RosterAdd } from "@/components/shop/RosterAdd";
import { Trash2 } from "lucide-react";

export const metadata = { title: "Team roster" };

export default async function ParticipantsPage() {
  const s = await requireUser("/account/participants");
  const list = s.orgId
    ? await db.participant.findMany({ where: { organizationId: s.orgId }, orderBy: { fullName: "asc" }, include: { _count: { select: { memberships: true } } } })
    : [];
  return (
    <div>
      <div className="border-b border-line pb-8">
      <p className="eyebrow">Competitor portal</p>
      <h1 className="title-1 mt-4">Team roster</h1>
      <p className="mt-3 text-sm text-stone">Competitors from your organisation. Add them once, then assign them to any class at checkout.</p>
      </div>
      <div className="mt-8"><RosterAdd /></div>
      <div className="mt-8 overflow-x-auto border-t border-line">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="border-b border-line text-left text-[10.5px] uppercase tracking-[0.16em] text-stone"><tr><th className="px-3 py-4">Name</th><th className="px-3 py-4">Position</th><th className="px-3 py-4">IC / Passport</th><th className="px-3 py-4">Entries</th><th /></tr></thead>
          <tbody className="divide-y divide-line/70">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="px-3 py-4 font-medium">{p.fullName}</td>
                <td className="px-3 py-4 text-stone">{p.position}</td>
                <td className="px-3 py-4 font-mono text-xs text-stone">{p.icOrPassport.replace(/\d{4}$/, "••••")}</td>
                <td className="px-3 py-4">{p._count.memberships}</td>
                <td className="px-3 py-4 text-right">
                  {p._count.memberships === 0 && (
                    <form action={deleteParticipantAction.bind(null, p.id)}><button className="p-1 text-stone hover:text-chilli" aria-label={`Remove ${p.fullName}`}><Trash2 size={15} /></button></form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
