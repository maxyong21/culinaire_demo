"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { UserPlus } from "lucide-react";
import { addParticipantAction } from "@/app/actions/shop";

export function RosterAdd() {
  const [f, setF] = useState({ fullName: "", icOrPassport: "", position: "", email: "" });
  const [err, setErr] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const router = useRouter();
  return (
    <form
      className="grid gap-3 border-l-2 border-gold bg-callout p-5 md:grid-cols-[1.4fr_1fr_1fr_1.2fr_auto]"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await addParticipantAction(f);
          if (r.error) return setErr(r.error);
          setErr(null);
          setF({ fullName: "", icOrPassport: "", position: "", email: "" });
          router.refresh();
        });
      }}
    >
      <input className="input" placeholder="Full name (as per IC)" aria-label="Full name" value={f.fullName} onChange={(e) => setF({ ...f, fullName: e.target.value })} />
      <input className="input" placeholder="IC / Passport" aria-label="IC or passport" value={f.icOrPassport} onChange={(e) => setF({ ...f, icOrPassport: e.target.value })} />
      <input className="input" placeholder="Position" aria-label="Position" value={f.position} onChange={(e) => setF({ ...f, position: e.target.value })} />
      <input className="input" placeholder="Email (optional)" aria-label="Email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} />
      <button className="btn-dark" disabled={pending}><UserPlus size={15} /> Add</button>
      {err && <p role="alert" className="text-sm text-chilli md:col-span-5">{err}</p>}
    </form>
  );
}
