"use client";
import { useRef } from "react";
import { switchAdminEdition } from "@/lib/demo/actions";

export function EditionSwitcher({ current, editions }: { current: string; editions: { id: string; year: number; status: string }[] }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} action={(fd) => switchAdminEdition(String(fd.get("editionId")))} className="flex items-center gap-2">
      <label htmlFor="ed" className="text-[10px] font-semibold uppercase tracking-[0.2em] text-stone">Edition</label>
      <select key={current} id="ed" name="editionId" defaultValue={current} onChange={() => ref.current?.requestSubmit()} className="border border-line bg-white py-1 pl-2.5 pr-8 font-display text-lg outline-none focus:border-gold">
        {editions.map((e) => <option key={e.id} value={e.id}>CM{e.year}{e.status === "ACTIVE" ? " · active" : e.status === "DRAFT" ? " · draft" : ""}</option>)}
      </select>
    </form>
  );
}
