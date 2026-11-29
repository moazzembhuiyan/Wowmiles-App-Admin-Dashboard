import { NotAvailable } from "@/features/vendor/not-available";

export function InvoiceList() {
  return (
    <NotAvailable
      title="Invoices"
      subtitle="Subscription and commission invoices"
      message="Invoices will appear here once billing is connected. Your commission statements are under Commissions."
    />
  );
}
