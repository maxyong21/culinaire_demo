"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { register } from "@/lib/demo/actions";

const STATES = ["Johor", "Kedah", "Kelantan", "Melaka", "Negeri Sembilan", "Pahang", "Penang", "Perak", "Perlis", "Sabah", "Sarawak", "Selangor", "Terengganu", "W.P. Kuala Lumpur", "W.P. Labuan", "W.P. Putrajaya"];

export function RegisterForm({ next }: { next?: string }) {
  const [state, setState] = useState<{ error?: string }>();
  const pending = false;
  const router = useRouter();
  const action = (fd: FormData) => {
    const r = register(Object.fromEntries([...fd.entries()].map(([k, v]) => [k, String(v)])));
    if (r.error) setState({ error: r.error });
    else router.push(r.redirectTo!);
  };
  return (
    <form action={action}>
      <p className="eyebrow">New organisation</p>
      <h1 className="title-1 mt-4">Create an account</h1>
      <p className="mt-3 text-sm text-stone">One account per hotel or institution. The coordinator can register any number of competitors and classes.</p>
      <input type="hidden" name="next" value={next ?? ""} />
      <fieldset className="mt-8">
        <legend className="caption mb-4 w-full border-b border-line pb-3">Organisation</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="orgName">Organisation name</label><input id="orgName" name="orgName" required className="input" placeholder="e.g. Hotel Seri Malaysia" /></div>
          <div><label className="label" htmlFor="orgType">Type</label>
            <select id="orgType" name="orgType" className="input"><option value="HOTEL">Hotel</option><option value="RESTAURANT">Restaurant</option><option value="INSTITUTION">Culinary institution</option><option value="INDEPENDENT">Independent</option></select></div>
          <div><label className="label" htmlFor="phone">Phone</label><input id="phone" name="phone" required className="input" placeholder="+60 3-xxxx xxxx" /></div>
          <div><label className="label" htmlFor="city">City</label><input id="city" name="city" required className="input" /></div>
          <div><label className="label" htmlFor="state">State</label><select id="state" name="state" className="input">{STATES.map((s) => <option key={s}>{s}</option>)}</select></div>
        </div>
      </fieldset>
      <fieldset className="mt-8">
        <legend className="caption mb-4 w-full border-b border-line pb-3">Coordinator login</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label" htmlFor="name">Your name</label><input id="name" name="name" required className="input" /></div>
          <div><label className="label" htmlFor="email">Email</label><input id="email" name="email" type="email" required className="input" /></div>
          <div><label className="label" htmlFor="password">Password</label><input id="password" name="password" type="password" minLength={6} required className="input" /></div>
        </div>
      </fieldset>
      {state?.error && <p role="alert" className="mt-4 text-sm text-chilli">{state.error}</p>}
      <button className="btn-primary btn-lg mt-10 w-full" disabled={pending}>{pending ? "Creating…" : "Create account"}</button>
      <p className="mt-5 text-sm text-stone">Already registered? <Link href="/login" className="font-semibold text-gold-deep hover:underline">Log in</Link></p>
    </form>
  );
}
