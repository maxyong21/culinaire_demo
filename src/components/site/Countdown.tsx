"use client";
import { useEffect, useState } from "react";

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
    <div className="flex gap-3 sm:gap-5" role="timer" aria-label="Countdown to event">
      {parts.map((v, i) => (
        <div key={i} className="min-w-16 border border-white/25 bg-black/25 px-3 py-3 text-center backdrop-blur-sm sm:min-w-20">
          <div className="font-display text-3xl tabular-nums text-white sm:text-4xl" suppressHydrationWarning>
            {now === null ? "--" : String(v).padStart(2, "0")}
          </div>
          <div className="mt-1 text-[10px] uppercase tracking-[0.2em] text-gold-light">{labels[i]}</div>
        </div>
      ))}
    </div>
  );
}
