"use client";

export function SelectAll({ formId }: { formId: string }) {
  return (
    <input
      type="checkbox"
      aria-label="Select all"
      className="h-4 w-4 accent-[#16130f]"
      onChange={(e) => document.querySelectorAll<HTMLInputElement>(`#${formId} input[name=ids]`).forEach((c) => (c.checked = e.target.checked))}
    />
  );
}

export function ConfirmButton({ children, message, className }: { children: React.ReactNode; message: string; className?: string }) {
  return (
    <button className={className} onClick={(e) => { if (!confirm(message)) e.preventDefault(); }}>
      {children}
    </button>
  );
}
