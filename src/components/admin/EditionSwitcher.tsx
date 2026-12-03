"use client";
import { useRef } from "react";
import { switchAdminEditionAction } from "@/app/actions/admin";

export function EditionSwitcher({ current, editions }: { current: string; editions: { id: string; year: number; status: string }[] }) {
  const ref = useRef<HTMLFormElement>(null);
  return (
    <form ref={ref} action={switchAdminEditionAction} className="flex items-center gap-2">
      <label htmlFor="ed" className="text-xs font-semibold uppercase tracking-wider text-stone">Edition</label>
      <select id="ed" name="editionId" defaultValue={current} onChange={() => ref.current?.requestSubmit()} className="rounded-sm border border-sand bg-white px-2 py-1.5 font-display text-lg">
        {editions.map((e) => <option key={e.id} value={e.id}>CM{e.year}{e.status === "ACTIVE" ? " · active" : e.status === "DRAFT" ? " · draft" : ""}</option>)}
      </select>
    </form>
  );
}
