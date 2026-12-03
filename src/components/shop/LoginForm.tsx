"use client";
import { useActionState, useRef } from "react";
import { KeyRound, ShieldCheck, Hotel, Sparkles } from "lucide-react";
import { loginAction } from "@/app/actions/auth";

const DEMO = [
  { icon: ShieldCheck, role: "Admin (Secretariat)", email: "admin@demo.culinaire.my", hint: "Review applications, manage editions & content" },
  { icon: Hotel, role: "Hotel coordinator", email: "chef@grandmeridian.demo", hint: "Grand Meridian KL — has existing entries" },
  { icon: Sparkles, role: "New hotel (clean slate)", email: "newhotel@demo.culinaire.my", hint: "Seri Andaman Resort — try a fresh registration" },
];

export function LoginForm({ next }: { next?: string }) {
  const [state, action, pending] = useActionState(loginAction, undefined);
  const emailRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const fill = (email: string) => {
    if (emailRef.current && pwRef.current) {
      emailRef.current.value = email;
      pwRef.current.value = "Demo@2027";
    }
  };
  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <form action={action} className="card p-6 sm:p-8">
        <h1 className="font-display text-3xl">Log in</h1>
        <p className="mt-1 text-sm text-stone">Hotel coordinators, competitors and secretariat.</p>
        <input type="hidden" name="next" value={next ?? ""} />
        <div className="mt-6 space-y-4">
          <div><label className="label" htmlFor="email">Email</label><input ref={emailRef} id="email" name="email" type="email" required autoComplete="email" className="input" /></div>
          <div><label className="label" htmlFor="password">Password</label><input ref={pwRef} id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
        </div>
        {state?.error && <p role="alert" className="mt-4 text-sm text-chilli">{state.error}</p>}
        <button className="btn-dark mt-6 w-full" disabled={pending}>{pending ? "Signing in…" : "Log in"}</button>
        <p className="mt-4 text-center text-sm text-stone">New hotel or institution? <a href={`/register${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-gold-deep hover:underline">Create an account</a></p>
      </form>

      <div className="border border-dashed border-gold/60 bg-[#fbf3e2] p-6 sm:p-8">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-gold-deep"><KeyRound size={14} /> Demo access</p>
        <p className="mt-2 text-sm text-ink-soft">Click an account to fill the form, then press <b>Log in</b>. Password for all: <code className="rounded bg-white px-1.5 py-0.5">Demo@2027</code></p>
        <ul className="mt-5 space-y-3">
          {DEMO.map((d) => (
            <li key={d.email}>
              <button type="button" onClick={() => fill(d.email)} className="flex w-full items-start gap-3 border border-sand bg-white p-4 text-left transition hover:border-gold">
                <d.icon size={20} className="mt-0.5 shrink-0 text-gold-deep" aria-hidden />
                <span>
                  <span className="block text-sm font-semibold">{d.role}</span>
                  <span className="block font-mono text-xs text-stone">{d.email}</span>
                  <span className="mt-1 block text-xs text-stone">{d.hint}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
