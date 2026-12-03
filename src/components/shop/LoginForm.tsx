"use client";
import { useRef, useState } from "react";
import { KeyRound, ShieldCheck, Hotel, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { login } from "@/lib/demo/actions";

const DEMO = [
  { icon: ShieldCheck, role: "Admin (Secretariat)", email: "admin@demo.culinaire.my", hint: "Review applications, manage editions & content" },
  { icon: Hotel, role: "Hotel coordinator", email: "chef@grandmeridian.demo", hint: "Grand Meridian KL — has existing entries" },
  { icon: Sparkles, role: "New hotel (clean slate)", email: "newhotel@demo.culinaire.my", hint: "Seri Andaman Resort — try a fresh registration" },
];

export function LoginForm({ next }: { next?: string }) {
  const [state, setState] = useState<{ error?: string }>();
  const pending = false;
  const router = useRouter();
  const action = (fd: FormData) => {
    const r = login(String(fd.get("email") || ""), String(fd.get("password") || ""), String(fd.get("next") || ""));
    if (r.error) setState({ error: r.error });
    else router.push(r.redirectTo!);
  };
  const emailRef = useRef<HTMLInputElement>(null);
  const pwRef = useRef<HTMLInputElement>(null);
  const fill = (email: string) => {
    if (emailRef.current && pwRef.current) {
      emailRef.current.value = email;
      pwRef.current.value = "Demo@2027";
    }
  };
  return (
    <div className="w-full">
      <form action={action}>
        <p className="eyebrow">Welcome back</p>
        <h1 className="title-1 mt-4">Log in</h1>
        <p className="mt-3 text-sm text-stone">Hotel coordinators, competitors and secretariat.</p>
        <input type="hidden" name="next" value={next ?? ""} />
        <div className="mt-8 space-y-5">
          <div><label className="label" htmlFor="email">Email</label><input ref={emailRef} id="email" name="email" type="email" required autoComplete="email" className="input" /></div>
          <div><label className="label" htmlFor="password">Password</label><input ref={pwRef} id="password" name="password" type="password" required autoComplete="current-password" className="input" /></div>
        </div>
        {state?.error && <p role="alert" className="mt-4 text-sm text-chilli">{state.error}</p>}
        <button className="btn-dark btn-lg mt-8 w-full" disabled={pending}>{pending ? "Signing in…" : "Log in"}</button>
        <p className="mt-5 text-sm text-stone">New hotel or institution? <Link href={`/register/${next ? `?next=${encodeURIComponent(next)}` : ""}`} className="font-semibold text-gold-deep hover:underline">Create an account</Link></p>
      </form>

      <div className="mt-12 border-t border-line pt-8">
        <p className="eyebrow flex items-center gap-2"><KeyRound size={13} /> Demo access</p>
        <p className="mt-2 text-sm text-ink-soft">Click an account to fill the form, then press <b>Log in</b>. Password for all: <code className="bg-cream px-1.5 py-0.5 font-mono text-[13px]">Demo@2027</code></p>
        <ul className="mt-5 space-y-2">
          {DEMO.map((d) => (
            <li key={d.email}>
              <button type="button" onClick={() => fill(d.email)} className="flex w-full items-start gap-4 border border-line bg-white p-4 text-left transition hover:border-gold hover:bg-callout">
                <d.icon size={18} strokeWidth={1.5} className="mt-0.5 shrink-0 text-gold-deep" aria-hidden />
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
