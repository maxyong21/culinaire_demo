"use client";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Check, UserPlus, Landmark, CreditCard, Wallet, FileText, ArrowLeft, ArrowRight, Lock } from "lucide-react";
import Link from "next/link";
import { addParticipant, submitCheckout } from "@/lib/demo/actions";
import { rm, cn } from "@/lib/format";

export type Slot = { key: string; classId: string; code: string; name: string; fee: number; min: number; max: number; team: boolean };
type P = { id: string; fullName: string; position: string };
type Billing = { billingName: string; billingEmail: string; billingPhone: string; billingAddress: string };

const STEPS = ["Competitors", "Billing", "Payment"];
const METHODS = [
  { id: "FPX", icon: Landmark, title: "FPX Online Banking", sub: "Maybank2u, CIMB Clicks, Public Bank & more" },
  { id: "CARD", icon: CreditCard, title: "Credit / Debit Card", sub: "Visa, Mastercard" },
  { id: "EWALLET", icon: Wallet, title: "e-Wallet", sub: "Touch 'n Go, GrabPay, Boost, ShopeePay" },
  { id: "INVOICE", icon: FileText, title: "Pay by Invoice", sub: "Bank transfer · upload proof of payment later" },
] as const;

export function CheckoutFlow({ slots, roster: initialRoster, billing: initialBilling, orgName, member }: { slots: Slot[]; roster: P[]; billing: Billing; orgName: string; member: boolean }) {
  const [step, setStep] = useState(0);
  const [roster, setRoster] = useState(initialRoster);
  const [assign, setAssign] = useState<Record<string, string[]>>(() => Object.fromEntries(slots.map((s) => [s.key, Array(s.min).fill("")])));
  const [billing, setBilling] = useState(initialBilling);
  const [method, setMethod] = useState<string>("FPX");
  const [agree, setAgree] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const [showAdd, setShowAdd] = useState(false);
  const [np, setNp] = useState({ fullName: "", icOrPassport: "", position: "" });
  const router = useRouter();
  const total = slots.reduce((a, s) => a + s.fee, 0);

  const step1Error = useMemo(() => {
    const perClass: Record<string, Set<string>> = {};
    for (const s of slots) {
      const m = assign[s.key].filter(Boolean);
      if (m.length < s.min) return `${s.code}: select ${s.min} competitor${s.min > 1 ? "s" : ""}.`;
      if (new Set(m).size !== m.length) return `${s.code}: the same person is selected twice.`;
      perClass[s.classId] ??= new Set();
      for (const id of m) {
        if (perClass[s.classId].has(id)) return `${s.code}: a competitor can only take one entry per class.`;
        perClass[s.classId].add(id);
      }
    }
    return null;
  }, [assign, slots]);

  const step2Error = !billing.billingName || !/^\S+@\S+\.\S+$/.test(billing.billingEmail) || billing.billingPhone.length < 6 || billing.billingAddress.length < 5 ? "Please complete all billing fields." : null;

  const go = (n: number) => {
    setError(null);
    if (n > step && step === 0 && step1Error) return setError(step1Error);
    if (n > step && step === 1 && step2Error) return setError(step2Error);
    setStep(n);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const addPerson = () =>
    start(async () => {
      const r = addParticipant(np);
      if (r.error) return setError(r.error);
      setRoster((x) => [...x, r.participant!]);
      setNp({ fullName: "", icOrPassport: "", position: "" });
      setShowAdd(false);
      setError(null);
    });

  const submit = () =>
    start(async () => {
      setError(null);
      if (!agree) return setError("Please accept the competition rules and terms.");
      const r = submitCheckout({
        entries: slots.map((s) => ({ classId: s.classId, members: assign[s.key].filter(Boolean) })),
        ...billing,
        paymentMethod: method,
        agree: true,
      });
      if (r.needLogin) return router.push("/login/?next=/checkout/");
      if (r.error) return setError(r.error);
      if (r.redirectTo) router.push(r.redirectTo);
    });

  const used = (s: Slot) => new Set(slots.filter((o) => o.classId === s.classId && o.key !== s.key).flatMap((o) => assign[o.key]));

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_380px] lg:gap-14">
      <div>
        {/* Stepper */}
        <ol className="mb-12 flex items-center gap-3 text-sm" aria-label="Checkout steps">
          {STEPS.map((label, i) => (
            <li key={label} className="flex flex-1 items-center gap-2">
              <span className={cn("flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-semibold", i < step ? "border-pandan bg-pandan text-white" : i === step ? "border-ink bg-ink text-ivory" : "border-line-strong bg-transparent text-stone")} aria-current={i === step ? "step" : undefined}>
                {i < step ? <Check size={14} /> : i + 1}
              </span>
              <span className={cn("hidden text-[10.5px] font-semibold uppercase tracking-[0.18em] sm:inline", i === step ? "text-ink" : "text-stone")}>{label}</span>
              {i < STEPS.length - 1 && <span className="h-px flex-1 bg-line-strong" />}
            </li>
          ))}
        </ol>

        {step === 0 && (
          <section aria-labelledby="s1">
            <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-line pb-6">
              <div>
                <h2 id="s1" className="title-2">Assign competitors</h2>
                <p className="mt-2 text-sm text-stone">Choose who from <b>{orgName}</b> competes in each entry.</p>
              </div>
              <button type="button" onClick={() => setShowAdd((v) => !v)} className="btn-outline btn-sm"><UserPlus size={14} /> Add competitor</button>
            </div>
            {showAdd && (
              <div className="mb-6 grid gap-3 border-l-2 border-gold bg-callout p-5 sm:grid-cols-[1.4fr_1fr_1fr_auto]">
                <input className="input" placeholder="Full name (as per IC)" value={np.fullName} onChange={(e) => setNp({ ...np, fullName: e.target.value })} aria-label="Full name" />
                <input className="input" placeholder="IC / Passport no." value={np.icOrPassport} onChange={(e) => setNp({ ...np, icOrPassport: e.target.value })} aria-label="IC or passport" />
                <input className="input" placeholder="Position" value={np.position} onChange={(e) => setNp({ ...np, position: e.target.value })} aria-label="Position" />
                <button type="button" className="btn-dark" onClick={addPerson} disabled={pending}>Save</button>
              </div>
            )}
            <div className="space-y-4">
              {slots.map((s, idx) => {
                const taken = used(s);
                return (
                  <div key={s.key} className="border border-line bg-white p-6">
                    <div className="mb-5 flex flex-wrap items-center gap-3">
                      <span className="code-tag">{s.code}</span>
                      <span className="title-3">{s.name}</span>
                      <span className="caption ml-auto">Entry {idx + 1} · {s.team ? `team of ${s.min}${s.max > s.min ? `–${s.max}` : ""}` : "individual"}</span>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      {assign[s.key].map((val, mi) => (
                        <div key={mi}>
                          <label className="label" htmlFor={`${s.key}-${mi}`}>{s.team ? (mi === 0 ? "Team captain" : `Member ${mi + 1}`) : "Competitor"}{mi >= s.min && " (optional)"}</label>
                          <select id={`${s.key}-${mi}`} className="input" value={val} onChange={(e) => setAssign((a) => ({ ...a, [s.key]: a[s.key].map((x, j) => (j === mi ? e.target.value : x)) }))}>
                            <option value="">— Select —</option>
                            {roster.map((p) => (
                              <option key={p.id} value={p.id} disabled={taken.has(p.id) || (assign[s.key].includes(p.id) && val !== p.id)}>
                                {p.fullName} · {p.position}
                              </option>
                            ))}
                          </select>
                        </div>
                      ))}
                    </div>
                    {s.team && assign[s.key].length < s.max && (
                      <button type="button" className="btn-link mt-4 text-gold-deep!" onClick={() => setAssign((a) => ({ ...a, [s.key]: [...a[s.key], ""] }))}>+ Add optional member</button>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {step === 1 && (
          <section aria-labelledby="s2" className="border border-line bg-white p-7 sm:p-9">
            <h2 id="s2" className="title-2">Billing details</h2>
            <p className="mt-2 text-sm text-stone">Pre-filled from your organisation profile. The receipt/invoice will be issued to this name.</p>
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              {([["billingName", "Bill to (organisation)"], ["billingEmail", "Billing email"], ["billingPhone", "Phone"]] as const).map(([k, l]) => (
                <div key={k} className={k === "billingName" ? "sm:col-span-2" : ""}>
                  <label className="label" htmlFor={k}>{l}</label>
                  <input id={k} className="input" value={billing[k]} onChange={(e) => setBilling({ ...billing, [k]: e.target.value })} />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="label" htmlFor="billingAddress">Billing address</label>
                <textarea id="billingAddress" rows={3} className="input" value={billing.billingAddress} onChange={(e) => setBilling({ ...billing, billingAddress: e.target.value })} />
              </div>
            </div>
          </section>
        )}

        {step === 2 && (
          <section aria-labelledby="s3">
            <h2 id="s3" className="title-2">Payment method</h2>
            <p className="mb-8 mt-2 text-sm text-stone">This demo uses a simulated payment gateway — no money is charged.</p>
            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Payment method">
              {METHODS.map((m) => (
                <button type="button" role="radio" aria-checked={method === m.id} key={m.id} onClick={() => setMethod(m.id)}
                  className={cn("flex items-start gap-4 border bg-white p-5 text-left transition", method === m.id ? "border-ink shadow-[inset_0_0_0_1px_var(--color-ink)]" : "border-line hover:border-line-strong")}>
                  <m.icon size={22} strokeWidth={1.5} className={method === m.id ? "text-gold-deep" : "text-stone"} aria-hidden />
                  <span><span className="block text-sm font-semibold">{m.title}</span><span className="block text-xs text-stone">{m.sub}</span></span>
                </button>
              ))}
            </div>
            {method === "INVOICE" && (
              <p className="callout mt-5">Your application will be submitted immediately and a proforma invoice issued. Upload your proof of transfer from <b>My Account</b>; entries are approved once payment is verified.</p>
            )}
            <label className="mt-8 flex items-start gap-3 border-t border-line pt-6 text-sm">
              <input type="checkbox" checked={agree} onChange={(e) => setAgree(e.target.checked)} className="mt-1 h-4 w-4 accent-ink" />
              <span>I confirm the competitor details are correct and that all competitors have read and accept the <Link href="/rules" className="font-semibold underline" target="_blank">CM rules &amp; regulations</Link> and the privacy notice (PDPA).</span>
            </label>
          </section>
        )}

        {error && <p role="alert" className="mt-5 border-l-2 border-chilli bg-chilli/[0.06] p-3 text-sm text-chilli">{error}</p>}
        <div className="mt-10 flex justify-between gap-3">
          {step > 0 ? <button type="button" className="btn-outline" onClick={() => go(step - 1)}><ArrowLeft size={16} /> Back</button> : <Link href="/cart" className="btn-outline"><ArrowLeft size={16} /> Cart</Link>}
          {step < 2 ? (
            <button type="button" className="btn-dark" onClick={() => go(step + 1)}>Continue <ArrowRight size={16} /></button>
          ) : (
            <button type="button" className="btn-primary" onClick={submit} disabled={pending}><Lock size={15} /> {pending ? "Submitting…" : method === "INVOICE" ? "Submit application" : `Pay ${rm(total)}`}</button>
          )}
        </div>
      </div>

      <aside className="tone-dark h-fit p-8 lg:sticky lg:top-28">
        <h2 className="eyebrow-light">Summary</h2>
        <p className="mt-3 text-xs text-ivory/55">{orgName} · {member ? "member rate" : "non-member rate"}</p>
        <ul className="mt-6 divide-y divide-white/10 border-y border-white/10 text-sm">
          {slots.map((s) => {
            const names = assign[s.key].filter(Boolean).map((id) => roster.find((p) => p.id === id)?.fullName.split(" ")[0]).join(", ");
            return (
              <li key={s.key} className="flex justify-between gap-3 py-3.5">
                <span className="text-ivory/90"><span className="font-mono text-[11px] text-gold-light">{s.code}</span> {s.name}{names && <span className="mt-0.5 block text-xs text-ivory/50">{names}</span>}</span>
                <span className="whitespace-nowrap tabular-nums text-ivory/90">{rm(s.fee)}</span>
              </li>
            );
          })}
        </ul>
        <div className="mt-6 flex items-baseline justify-between"><span className="caption text-ivory/55!">Total</span><span className="numeral text-4xl">{rm(total)}</span></div>
      </aside>
    </div>
  );
}
