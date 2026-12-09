import InvoicePreview from "@/components/InvoicePreview";
import SpendPreview from "@/components/SpendPreview";
import AIPreview from "@/components/AIPreview";
import type { PreviewKind } from "@/lib/products";

/** The app-window mockup for a product (the same ones used in the Products menu). */
export default function ProductPreview({ kind }: { kind: PreviewKind }) {
  if (kind === "invoice") return <InvoicePreview />;
  if (kind === "spend") return <SpendPreview />;
  return <AIPreview />;
}
