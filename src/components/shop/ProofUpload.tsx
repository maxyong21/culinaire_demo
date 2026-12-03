"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Upload } from "lucide-react";
import { uploadProofAction } from "@/app/actions/shop";

export function ProofUpload({ orderNo }: { orderNo: string }) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ ok: boolean; t: string } | null>(null);
  const router = useRouter();
  return (
    <form
      action={(fd) =>
        start(async () => {
          const r = await uploadProofAction(orderNo, fd);
          setMsg(r.error ? { ok: false, t: r.error } : { ok: true, t: r.message ?? "Uploaded" });
          if (r.ok) router.refresh();
        })
      }
      className="flex flex-wrap items-center gap-3"
    >
      <label className="sr-only" htmlFor="proof">Proof of payment file</label>
      <input id="proof" name="proof" type="file" accept="image/*,application/pdf" required className="text-sm file:mr-3 file:rounded-sm file:border-0 file:bg-ink file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white" />
      <button className="btn-primary btn-sm" disabled={pending}><Upload size={14} /> {pending ? "Uploading…" : "Upload proof"}</button>
      {msg && <p role="status" className={msg.ok ? "w-full text-sm text-pandan" : "w-full text-sm text-chilli"}>{msg.t}</p>}
    </form>
  );
}
