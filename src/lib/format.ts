const inr = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", minimumFractionDigits: 2 });
const inrShort = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });

/** Paise → "₹1,23,456.00" */
export function money(paise: number | null | undefined) {
  return inr.format((paise ?? 0) / 100);
}

/** Paise → "₹1,23,456" (no decimals) */
export function moneyShort(paise: number | null | undefined) {
  return inrShort.format((paise ?? 0) / 100);
}

const dateFmt = new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric", timeZone: "Asia/Kolkata" });
const dateTimeFmt = new Intl.DateTimeFormat("en-IN", {
  day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "Asia/Kolkata",
});

/** "2026-12-09" or ISO timestamp → "09 Dec 2026" */
export function date(v: string | null | undefined) {
  if (!v) return "—";
  return dateFmt.format(new Date(v.length === 10 ? `${v}T00:00:00+05:30` : v));
}

export function dateTime(v: string | null | undefined) {
  return v ? dateTimeFmt.format(new Date(v)) : "—";
}

/** Today in India as YYYY-MM-DD. */
export function todayIso() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }).format(new Date());
}

export function addDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** Days from today until `iso` (negative = past). */
export function daysUntil(iso: string) {
  return Math.round((Date.parse(`${iso}T00:00:00Z`) - Date.parse(`${todayIso()}T00:00:00Z`)) / 86_400_000);
}

export function initials(name: string) {
  return name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("") || "?";
}
