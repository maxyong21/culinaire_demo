"use client";
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Lock, ShieldCheck, Loader2 } from "lucide-react";
import { FPX_BANKS, EWALLETS } from "@/lib/constants";
import { cn } from "@/lib/format";

type Outcome = "success" | "failure" | "timeout";
type PayFn = (outcome: Outcome, channel: string) => Promise<{ redirectTo?: string; error?: string; needLogin?: boolean }>;

/** Neutral sandbox gateway — deliberately not styled after any real bank or payment provider. */
export function MockGateway({ method, amount, reference, merchant, pay }: { method: string; amount: string; reference: string; merchant: string; pay: PayFn }) {
  const [bank, setBank] = useState(method === "EWALLET" ? EWALLETS[0] : FPX_BANKS[0]);
  const [card, setCard] = useState("4242 4242 4242 4242");
  const [exp, setExp] = useState("12/29");
  const [cvc, setCvc] = useState("123");
  const [pending, start] = useTransition();
  const [stage, setStage] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const router = useRouter();

  const run = (outcome: Outcome) =>
    start(async () => {
      setErr(null);
      setStage(method === "FPX" ? `Redirecting to ${bank}…` : method === "EWALLET" ? `Waiting for ${bank} approval…` : "Authorising card…");
      await new Promise((r) => setTimeout(r, 1400));
      const channel = method === "CARD" ? `Card •••• ${card.replace(/\s/g, "").slice(-4)}` : bank;
      const r = await pay(outcome, channel);
      if (r.error) { setErr(r.error); setStage(null); return; }
      if (r.redirectTo) router.push(r.redirectTo);
    });

  const payCard = () => {
    const n = card.replace(/\s/g, "");
    if (n.length < 15) return setErr("Enter a test card number.");
    run(n.endsWith("0002") ? "failure" : "success");
  };

  return (
    <div className="mx-auto max-w-lg overflow-hidden rounded-md border border-slate-200 bg-white font-sans shadow-[0_30px_60px_-30px_rgba(17,16,14,0.45)]">
      <div className="flex items-center justify-between bg-slate-800 px-6 py-4 text-white">
        <span className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={18} className="text-emerald-400" /> SecurePay <span className="rounded bg-amber-400 px-1.5 py-0.5 text-[10px] font-bold text-slate-900">SANDBOX</span></span>
        <span className="flex items-center gap-1 text-xs text-slate-300"><Lock size={12} /> 256-bit (simulated)</span>
      </div>
      <div className="border-b border-slate-100 bg-slate-50 px-6 py-4 text-sm">
        <div className="flex justify-between"><span className="text-slate-500">Merchant</span><span className="font-medium">{merchant}</span></div>
        <div className="flex justify-between"><span className="text-slate-500">Reference</span><span className="font-mono">{reference}</span></div>
        <div className="mt-2 flex items-baseline justify-between"><span className="text-slate-500">Amount</span><span className="text-2xl font-bold">{amount}</span></div>
      </div>

      {stage && pending ? (
        <div className="flex flex-col items-center gap-3 px-6 py-16 text-slate-600"><Loader2 className="animate-spin" size={32} /><p className="text-sm">{stage}</p></div>
      ) : (
        <div className="space-y-4 px-6 py-6">
          {method === "CARD" ? (
            <>
              <div><label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="cc">Card number</label><input id="cc" className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm" value={card} onChange={(e) => setCard(e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="exp">Expiry</label><input id="exp" className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm" value={exp} onChange={(e) => setExp(e.target.value)} /></div>
                <div><label className="mb-1 block text-xs font-medium text-slate-600" htmlFor="cvc">CVC</label><input id="cvc" className="w-full rounded border border-slate-300 px-3 py-2 font-mono text-sm" value={cvc} onChange={(e) => setCvc(e.target.value)} /></div>
              </div>
              <p className="rounded bg-slate-50 p-3 text-xs text-slate-500">Test cards: <code>4242 4242 4242 4242</code> → approved · <code>4000 0000 0000 0002</code> → declined</p>
              <button className="w-full rounded bg-emerald-600 py-3 text-sm font-semibold text-white hover:bg-emerald-700" onClick={payCard}>Pay {amount}</button>
            </>
          ) : (
            <>
              <p className="text-xs font-medium text-slate-600">{method === "FPX" ? "Select your bank" : "Select e-wallet"}</p>
              <div className="grid grid-cols-2 gap-2">
                {(method === "FPX" ? FPX_BANKS : EWALLETS).map((b) => (
                  <button key={b} type="button" onClick={() => setBank(b)} className={cn("rounded border px-3 py-2.5 text-left text-sm", bank === b ? "border-emerald-600 bg-emerald-50 font-semibold" : "border-slate-200 hover:border-slate-400")}>{b}</button>
                ))}
              </div>
            </>
          )}
          <div className="border-t border-dashed border-slate-200 pt-4">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Demo controls — simulate the bank&apos;s response</p>
            <div className="grid grid-cols-3 gap-2">
              <button className="rounded bg-emerald-600 px-2 py-2.5 text-xs font-semibold text-white hover:bg-emerald-700" onClick={() => run("success")}>✓ Success</button>
              <button className="rounded bg-red-600 px-2 py-2.5 text-xs font-semibold text-white hover:bg-red-700" onClick={() => run("failure")}>✕ Failure</button>
              <button className="rounded bg-slate-500 px-2 py-2.5 text-xs font-semibold text-white hover:bg-slate-600" onClick={() => run("timeout")}>⏱ Timeout</button>
            </div>
          </div>
          {err && <p role="alert" className="text-sm text-red-600">{err}</p>}
        </div>
      )}
      <p className="border-t border-slate-100 bg-slate-50 px-6 py-3 text-center text-[11px] text-slate-400">Simulated payment page for demonstration. No real transaction takes place.</p>
    </div>
  );
}
