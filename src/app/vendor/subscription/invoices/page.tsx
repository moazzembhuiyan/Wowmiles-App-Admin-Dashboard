import type { Metadata } from "next";
import { InvoiceList } from "@/features/vendor/subscription/components/invoice-list";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return <InvoiceList />;
}
