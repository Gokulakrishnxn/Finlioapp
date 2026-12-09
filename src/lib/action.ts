import { z } from "zod";

export type ActionResult<T = { id?: string }> = { ok: true; data?: T } | { ok: false; error: string; fieldErrors?: Record<string, string> };

/** First error message per field, for inline form errors. */
export function fieldErrors(err: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of err.issues) {
    const key = issue.path.join(".");
    if (key && !out[key]) out[key] = issue.message;
  }
  return out;
}

/** Empty strings → null so optional columns stay clean. */
export const optText = (max = 300) =>
  z.string().trim().max(max).optional().nullable().transform((v) => (v ? v : null));

/** Turn a Postgres / PostgREST error into a sentence for the UI. */
export function dbError(message: string) {
  if (message.includes("invoices_customer_tenant") || message.includes("violates foreign key") && message.includes("customer"))
    return "This customer has invoices, so it can't be deleted. Archive it instead.";
  if (message.includes("duplicate key")) return "That already exists.";
  return message.replace(/^.*?:\s*/, "").replace(/^\w/, (c) => c.toUpperCase());
}
