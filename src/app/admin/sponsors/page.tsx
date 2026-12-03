"use client";
import { Trash2 } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { sortBy, sponsorsOf } from "@/lib/demo/queries";
import { removeSponsor, saveSponsor } from "@/lib/demo/actions";
import { SPONSOR_TIERS, TIER_LABEL } from "@/lib/constants";
import { AdminTitle, Panel } from "@/components/admin/ui";
import { SponsorLogo } from "@/components/site/SponsorLogo";

export default function SponsorsAdmin() {
  const { db, adminEd: e } = useApp();
  const list = sponsorsOf(db, e.id);
  const all = sortBy(db.sponsors, (s) => s.name);
  const inEdition = new Set(list.map((l) => l.sponsorId));
  return (
    <div>
      <AdminTitle title="Sponsors" sub={`CM${e.year} · ${list.length} partners. Only Title, Platinum & Gold appear on the homepage; all tiers appear on /sponsors.`} />
      <div className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
        <div className="space-y-4">
          {SPONSOR_TIERS.map((tier) => {
            const t = list.filter((l) => l.tier === tier);
            return (
              <Panel key={tier} title={`${TIER_LABEL[tier]} (${t.length})`}>
                <ul className="divide-y divide-line">
                  {t.map((s) => (
                    <li key={s.sponsorId} className="flex flex-wrap items-center gap-3 px-4 py-2">
                      <div className="w-64"><SponsorLogo {...s.sponsor} size="sm" /></div>
                      <form action={(fd) => { const f = fdo(fd); saveSponsor(e.id, { sponsorId: f.sponsorId || undefined, tier: f.tier, name: f.name, website: f.website, color: f.color }); }} className="ml-auto flex gap-2">
                        <input type="hidden" name="editionId" value={e.id} /><input type="hidden" name="sponsorId" value={s.sponsorId} />
                        <select name="tier" defaultValue={s.tier} className="input py-1.5! text-xs!" aria-label="Tier">{SPONSOR_TIERS.map((x) => <option key={x} value={x}>{x}</option>)}</select>
                        <button className="btn-outline btn-sm">Move</button>
                      </form>
                      <form action={() => removeSponsor(e.id, s.sponsorId)}><button className="p-2 text-stone hover:text-chilli" aria-label={`Remove ${s.sponsor.name}`}><Trash2 size={15} /></button></form>
                    </li>
                  ))}
                  {!t.length && <li className="px-4 py-3 text-xs text-stone">None</li>}
                </ul>
              </Panel>
            );
          })}
        </div>
        <div className="space-y-6">
          <Panel title="Add existing sponsor">
            <form action={(fd) => { const f = fdo(fd); saveSponsor(e.id, { sponsorId: f.sponsorId || undefined, tier: f.tier, name: f.name, website: f.website, color: f.color }); }} className="space-y-3 p-5">
              <input type="hidden" name="editionId" value={e.id} />
              <select name="sponsorId" required className="input" aria-label="Sponsor">{all.filter((s) => !inEdition.has(s.id)).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
              <select name="tier" className="input" aria-label="Tier">{SPONSOR_TIERS.map((x) => <option key={x} value={x}>{TIER_LABEL[x]}</option>)}</select>
              <button className="btn-dark w-full">Add to CM{e.year}</button>
            </form>
          </Panel>
          <Panel title="Create new sponsor">
            <form action={(fd) => { const f = fdo(fd); saveSponsor(e.id, { sponsorId: f.sponsorId || undefined, tier: f.tier, name: f.name, website: f.website, color: f.color }); }} className="space-y-3 p-5">
              <input type="hidden" name="editionId" value={e.id} />
              <input name="name" required placeholder="Company name" className="input" aria-label="Company name" />
              <input name="website" placeholder="Website URL" className="input" aria-label="Website" />
              <div className="flex items-center gap-3"><label htmlFor="color" className="text-xs text-stone">Brand colour</label><input id="color" name="color" type="color" defaultValue="#b8893a" /></div>
              <select name="tier" className="input" aria-label="Tier">{SPONSOR_TIERS.map((x) => <option key={x} value={x}>{TIER_LABEL[x]}</option>)}</select>
              <p className="text-xs text-stone">Logo upload (with mandatory alt text) is part of Phase 2 media library.</p>
              <button className="btn-dark w-full">Create sponsor</button>
            </form>
          </Panel>
        </div>
      </div>
    </div>
  );
}
