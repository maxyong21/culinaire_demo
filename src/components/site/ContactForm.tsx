"use client";
import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

export function ContactForm() {
  const [sent, setSent] = useState(false);
  if (sent)
    return (
      <div className="flex flex-col items-center justify-center border border-line bg-white p-12 text-center">
        <CheckCircle2 size={40} strokeWidth={1.3} className="text-pandan" />
        <p className="title-2 mt-5">Message sent</p>
        <p className="mt-2 text-sm text-stone">The secretariat usually replies within two working days. (Demo — no email was sent.)</p>
      </div>
    );
  return (
    <form className="space-y-5 border border-line bg-white p-7 sm:p-10" onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
      <h2 className="title-2">Send a message</h2>
      <div className="grid gap-5 sm:grid-cols-2">
        <div><label className="label" htmlFor="cn">Name</label><input id="cn" required className="input" /></div>
        <div><label className="label" htmlFor="ce">Email</label><input id="ce" type="email" required className="input" /></div>
      </div>
      <div><label className="label" htmlFor="ct">Topic</label><select id="ct" className="input"><option>Competition registration</option><option>Partnership</option><option>Visitor tickets</option><option>Media</option><option>Other</option></select></div>
      <div><label className="label" htmlFor="cm">Message</label><textarea id="cm" rows={6} required className="input" /></div>
      <button className="btn-dark w-full">Send message</button>
    </form>
  );
}
