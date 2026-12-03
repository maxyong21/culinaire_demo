"use client";
import Link from "next/link";
import { useState } from "react";
import { Copy, Archive, Rocket, Eye } from "lucide-react";
import { useApp, fdo } from "@/lib/demo/hooks";
import { regState, sortBy } from "@/lib/demo/queries";
import { cloneEdition, setEditionStatus, updateEdition } from "@/lib/demo/actions";
import { fmtDate } from "@/lib/format";
import { AdminTitle, Flash, Panel } from "@/components/admin/ui";
import { Badge } from "@/components/ui/Badge";
import { ConfirmButton } from "@/components/admin/SelectAll";

const iso = (d: string) => new Date(new Date(d).getTime() + 8 * 3600000).toISOString().slice(0, 10);

export default function EditionsAdmin() {
  const [sp, setSp] = useState<{ msg?: string; err?: string }>({});
  const { db, adminEd: current } = useApp();
  const editions = sortBy(db.editions, (e) => e.year, -1).map((e) => ({ ...e, _count: { classes: db.classes.filter((c) => c.editionId === e.id).length, orders: db.orders.filter((o) => o.editionId === e.id).length, results: db.results.filter((r) => r.editionId === e.id).length } }));
  const latest = editions[0];
  return (
    <div>
      <Flash msg={sp.msg} err={sp.err} />
      <AdminTitle title="Editions" sub="Each biennial edition has its own classes, judges, committee, schedule, sponsors, registrations and results." />

      <div className="grid gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Panel title="All editions">
          <ul className="divide-y divide-line">
            {editions.map((e) => (
              <li key={e.id} className="flex flex-wrap items-center gap-4 p-5">
                <p className="w-20 font-display text-3xl">{e.year}</p>
                <div className="min-w-40 flex-1 text-sm">
                  <p className="font-medium">{e.name} <Badge tone={e.status === "ACTIVE" ? "green" : e.status === "DRAFT" ? "amber" : "slate"}>{e.status}</Badge>{e.id === current.id && <span className="ml-2 text-xs text-gold-deep">● editing</span>}</p>
                  <p className="text-xs text-stone">{fmtDate(e.startDate)} · {e._count.classes} classes · {e._count.orders} applications · {e._count.results} results{e.clonedFromId && " · cloned"}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {e.status !== "ACTIVE" && (
                    <form action={() => setEditionStatus(e.id, "ACTIVE")}>
                      <ConfirmButton message={`Make CM${e.year} the live edition? The current active edition will be archived.`} className="btn btn-sm bg-pandan text-white"><Rocket size={13} /> Set active</ConfirmButton>
                    </form>
                  )}
                  {e.status === "ACTIVE" && (
                    <form action={() => setEditionStatus(e.id, "ARCHIVED")}>
                      <ConfirmButton message={`Archive CM${e.year}? It will move to Past Editions.`} className="btn-outline btn-sm"><Archive size={13} /> Archive</ConfirmButton>
                    </form>
                  )}
                  {e.status === "ARCHIVED" && <Link href={`/editions/${e.year}/`} className="btn-outline btn-sm"><Eye size={13} /> Archive page</Link>}
                </div>
              </li>
            ))}
          </ul>
        </Panel>

        <Panel title="Clone edition (new biennial cycle)">
          <form action={(fd) => { const f = fdo(fd); const r = cloneEdition(f.sourceId, Number(f.year), { classes: !!f.classes, judges: !!f.judges, committee: !!f.committee, sponsors: !!f.sponsors, schedule: !!f.schedule }); setSp(r.error ? { err: r.error } : { msg: r.message }); }} className="space-y-4 p-5 text-sm">
            <div className="grid grid-cols-2 gap-3">
              <div><label className="label" htmlFor="sourceId">Copy from</label><select id="sourceId" name="sourceId" defaultValue={latest.id} className="input">{editions.map((e) => <option key={e.id} value={e.id}>CM{e.year}</option>)}</select></div>
              <div><label className="label" htmlFor="year">New year</label><input id="year" name="year" type="number" defaultValue={latest.year + 2} className="input" /></div>
            </div>
            <fieldset>
              <legend className="label">Include</legend>
              {[["classes", "Categories & classes (fees, slot limits)"], ["judges", "Judges panel"], ["committee", "Organising committee"], ["sponsors", "Sponsors & tiers"], ["schedule", "Schedule template (dates shifted)"]].map(([k, l]) => (
                <label key={k} className="flex items-center gap-2 py-1"><input type="checkbox" name={k} defaultChecked className="h-4 w-4 accent-ink" /> {l}</label>
              ))}
            </fieldset>
            <p className="text-xs text-stone">Applications, results, news and gallery are never copied. The new edition starts as a <b>draft</b> — publish it with “Set active”.</p>
            <button className="btn-dark w-full"><Copy size={15} /> Clone edition</button>
          </form>
        </Panel>
      </div>

      <Panel title={`CM${current.year} settings`} className="mt-6">
        <form key={current.id} action={(fd) => { updateEdition(current.id, fdo(fd)); setSp({ msg: "Edition settings saved — public site updated." }); }} className="grid gap-4 p-5 text-sm md:grid-cols-4">
          <div className="md:col-span-2"><label className="label" htmlFor="theme">Theme</label><input id="theme" name="theme" defaultValue={current.theme ?? ""} className="input" /></div>
          <div><label className="label" htmlFor="venueName">Venue</label><input id="venueName" name="venueName" defaultValue={current.venueName} className="input" /></div>
          <div><label className="label" htmlFor="venueAddress">Venue address</label><input id="venueAddress" name="venueAddress" defaultValue={current.venueAddress} className="input" /></div>
          <div><label className="label" htmlFor="startDate">Event starts</label><input id="startDate" name="startDate" type="date" defaultValue={iso(current.startDate)} className="input" /></div>
          <div><label className="label" htmlFor="endDate">Event ends</label><input id="endDate" name="endDate" type="date" defaultValue={iso(current.endDate)} className="input" /></div>
          <div><label className="label" htmlFor="regOpensAt">Registration opens</label><input id="regOpensAt" name="regOpensAt" type="date" defaultValue={iso(current.regOpensAt)} className="input" /></div>
          <div><label className="label" htmlFor="regClosesAt">Registration closes</label><input id="regClosesAt" name="regClosesAt" type="date" defaultValue={iso(current.regClosesAt)} className="input" /></div>
          <div>
            <label className="label" htmlFor="regOverride">Registration override</label>
            <select id="regOverride" name="regOverride" defaultValue={current.regOverride ?? ""} className="input"><option value="">Automatic (by dates)</option><option value="OPEN">Force open</option><option value="CLOSED">Force closed</option></select>
            <p className="mt-1 text-xs text-stone">Currently: <b>{regState(current)}</b></p>
          </div>
          <div><label className="label" htmlFor="tg">General ticket (RM)</label><input id="tg" name="ticketPriceGeneral" type="number" step="0.01" defaultValue={current.ticketPriceGeneral / 100} className="input" /></div>
          <div><label className="label" htmlFor="ts">Student ticket (RM)</label><input id="ts" name="ticketPriceStudent" type="number" step="0.01" defaultValue={current.ticketPriceStudent / 100} className="input" /></div>
          <div />
          <div className="md:col-span-2"><label className="label" htmlFor="bannerEn">Banner message (EN)</label><input id="bannerEn" name="bannerEn" defaultValue={current.bannerEn ?? ""} className="input" /></div>
          <div className="md:col-span-2"><label className="label" htmlFor="bannerMs">Banner message (BM)</label><input id="bannerMs" name="bannerMs" defaultValue={current.bannerMs ?? ""} className="input" /></div>
          <div className="md:col-span-4"><label className="label" htmlFor="summaryEn">Summary</label><textarea id="summaryEn" name="summaryEn" rows={2} defaultValue={current.summaryEn} className="input" /></div>
          <div className="md:col-span-4"><button className="btn-dark">Save settings</button></div>
        </form>
      </Panel>
    </div>
  );
}
