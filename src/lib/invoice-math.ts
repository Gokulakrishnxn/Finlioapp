/** Invoice totals. All money is integer paise; shared by the editor preview and server actions. */

export type LineInput = {
  quantity: number;
  unit_price: number; // paise
  discount_pct: number;
  tax_rate: number;
};

export type Totals = {
  subtotal: number;
  discount_total: number;
  taxable: number;
  cgst: number;
  sgst: number;
  igst: number;
  total: number;
  /** tax per rate, for the summary block */
  byRate: { rate: number; taxable: number; tax: number }[];
};

export function lineAmount(l: LineInput) {
  return Math.round(l.quantity * l.unit_price * (1 - l.discount_pct / 100));
}

/** Intra-state supply (supplier state = place of supply) splits tax into CGST + SGST; otherwise IGST. */
export function isIntraState(businessState: string | null | undefined, placeOfSupply: string | null | undefined) {
  return !!businessState && !!placeOfSupply && businessState === placeOfSupply;
}

export function computeTotals(lines: LineInput[], intraState: boolean): Totals {
  let subtotal = 0, taxable = 0, cgst = 0, sgst = 0, igst = 0;
  const rates = new Map<number, { taxable: number; tax: number }>();
  for (const l of lines) {
    const gross = Math.round(l.quantity * l.unit_price);
    const amount = lineAmount(l);
    const tax = Math.round((amount * l.tax_rate) / 100);
    subtotal += gross;
    taxable += amount;
    if (intraState) {
      const half = Math.round(tax / 2);
      cgst += half;
      sgst += tax - half;
    } else {
      igst += tax;
    }
    const r = rates.get(l.tax_rate) ?? { taxable: 0, tax: 0 };
    r.taxable += amount;
    r.tax += tax;
    rates.set(l.tax_rate, r);
  }
  return {
    subtotal,
    discount_total: subtotal - taxable,
    taxable,
    cgst,
    sgst,
    igst,
    total: taxable + cgst + sgst + igst,
    byRate: [...rates.entries()].sort((a, b) => a[0] - b[0]).map(([rate, v]) => ({ rate, ...v })),
  };
}

/** "1,234.50" → 123450 paise. Returns null when not a valid amount. */
export function toPaise(v: string | number): number | null {
  const n = typeof v === "number" ? v : Number(String(v).replace(/[,\s₹]/g, ""));
  if (!Number.isFinite(n) || n < 0) return null;
  return Math.round(n * 100);
}

export function fromPaise(p: number) {
  return (p / 100).toFixed(2);
}
