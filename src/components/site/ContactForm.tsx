"use client";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="card flex flex-col items-center justify-center p-10 text-center">
        <CheckCircle2 size={44} className="text-pandan" />
        <p className="mt-4 font-display text-2xl">Message sent</p>
        <p className="mt-2 text-sm text-stone">The secretariat usually replies within two working days. (Demo — no email was sent.)</p>
      </div>
    );
  return (
    <form className="card space-y-4 p-6 sm:p-8" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <h2 className="font-display text-3xl">Send us a message</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        <div><label className="label" htmlFor="cn">Name</label><input id="cn" required className="input" /></div>
        <div><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" required className="input" /></div>
      </div>
      <div><label className="label" htmlFor="ct">Topic</label><select id="ct" className="input"><option>Competition registration</option><option>Sponsorship</option><option>Visitor tickets</option><option>Media</option><option>Other</option></select></div>
      <div><label className="label" htmlFor="cm">Message</label><textarea id="cm" rows={5} required className="input" /></div>
      <button className="btn-dark w-full">Send message</button>
    </form>
  );
}
