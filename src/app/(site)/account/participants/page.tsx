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
      <h1 className="h-display text-4xl">Team roster</h1>
      <p className="mt-2 text-sm text-stone">Competitors from your organisation. Add them once, then assign them to any class at checkout.</p>
      <div className="mt-8"><RosterAdd /></div>
      <div className="mt-8 overflow-x-auto border border-sand bg-white">
        <table className="w-full min-w-[560px] text-sm">
          <thead className="bg-cream/60 text-left text-xs uppercase tracking-wider text-stone"><tr><th className="px-4 py-3">Name</th><th className="px-4 py-3">Position</th><th className="px-4 py-3">IC / Passport</th><th className="px-4 py-3">Entries</th><th /></tr></thead>
          <tbody className="divide-y divide-sand">
            {list.map((p) => (
              <tr key={p.id}>
                <td className="px-4 py-3 font-medium">{p.fullName}</td>
                <td className="px-4 py-3 text-stone">{p.position}</td>
                <td className="px-4 py-3 font-mono text-xs text-stone">{p.icOrPassport.replace(/\d{4}$/, "••••")}</td>
                <td className="px-4 py-3">{p._count.memberships}</td>
                <td className="px-4 py-3 text-right">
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
