"use client";

import { Card, Segmented } from "@/components/ui";
import { financeTabs } from "@/features/admin/finance/data/finance";
import { InvoiceSummary } from "./invoice-summary";

type Props = { outstandingMiles: number; outstandingEurMinor: number };

export function InvoicesView(props: Props) {
  return (
    <>
      <Segmented items={financeTabs} value="Invoices" />
      <InvoiceSummary {...props} />
      <Card className="px-5 py-12 text-center">
        <p className="text-[14px] font-semibold text-ink-tertiary">Invoices are not available yet</p>
        <p className="mt-1 text-[12px] text-ink-tertiary">Supplier invoices and refund requests will appear here once billing is connected.</p>
      </Card>
    </>
  );
}
