const TZ = "Asia/Kuala_Lumpur";

export function rm(sen: number) {
  return "RM " + (sen / 100).toLocaleString("en-MY", { minimumFractionDigits: sen % 100 ? 2 : 0, maximumFractionDigits: 2 });
}

export function fmtDate(d: Date | string, opts: Intl.DateTimeFormatOptions = { day: "numeric", month: "short", year: "numeric" }) {
  return new Date(d).toLocaleDateString("en-MY", { timeZone: TZ, ...opts });
}

export function fmtDateTime(d: Date | string) {
  return new Date(d).toLocaleString("en-MY", {
    timeZone: TZ,
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function fmtRange(a: Date | string, b: Date | string) {
  const s = new Date(a), e = new Date(b);
  const sameMonth = s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear();
  if (sameMonth) return `${s.getDate()}–${fmtDate(e, { day: "numeric", month: "long", year: "numeric" })}`;
  return `${fmtDate(s, { day: "numeric", month: "short" })} – ${fmtDate(e)}`;
}

export function cn(...c: (string | false | null | undefined)[]) {
  return c.filter(Boolean).join(" ");
}

export function ordinal(n: number) {
  const s = ["th", "st", "nd", "rd"], v = n % 100;
  return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
