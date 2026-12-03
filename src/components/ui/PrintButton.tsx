"use client";
import { Printer } from "lucide-react";

export function PrintButton({ label = "Print / Save as PDF" }: { label?: string }) {
  return (
    <button type="button" onClick={() => window.print()} className="btn-outline">
      <Printer size={16} /> {label}
    </button>
  );
}
