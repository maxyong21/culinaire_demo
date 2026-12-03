"use client";
import { useEffect, useState } from "react";

/** Refined countdown: large serif numerals separated by hairlines. */
export function Countdown({ target, labels }: { target: string; labels: [string, string, string, string] }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  const diff = Math.max(0, new Date(target).getTime() - (now ?? Date.now()));
  const parts = [Math.floor(diff / 86400000), Math.floor(diff / 3600000) % 24, Math.floor(diff / 60000) % 60, Math.floor(diff / 1000) % 60];
  return (
    <div className="flex divide-x divide-white/15" role="timer" aria-label="Countdown to event">
      {parts.map((v, i) => (
        <div key={i} className="px-4 first:pl-0 last:pr-0 sm:px-6">
          <div className="numeral text-[2.6rem] leading-none text-ivory sm:text-[3.4rem]" suppressHydrationWarning>
            {now === null ? "––" : String(v).padStart(2, "0")}
          </div>
          <div className="mt-2.5 text-[10px] font-semibold uppercase tracking-[0.24em] text-gold-light/90">{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}
