"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PrimaryCell, RowActions, Segmented, useToast, type Column, type PillTone } from "@/components/ui";
import { financeTabs, invoices as seed, invoiceTotal, type Invoice } from "@/features/admin/finance/data/finance";
import { InvoiceSummary } from "./invoice-summary";
import { RefundRequests } from "./refund-requests";

const statusTone: Record<Invoice["status"], PillTone> = { Overdue: "error", Sent: "neutral", Paid: "success" };

const columns: Column<Invoice>[] = [
  { header: "Vendor", cell: (r) => <PrimaryCell title={r.vendor} sub={r.kind} /> },
  { header: "Invoice", cell: (r) => <span className="whitespace-nowrap text-ink-tertiary">{r.ref}</span> },
  { header: "Amount", cell: (r) => <span className="text-[16px] font-semibold">{r.amount}</span> },
  { header: "Due", cell: (r) => <span className="whitespace-nowrap text-ink-tertiary">{r.due}</span> },
  { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
];

export function InvoicesView() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.vendor} ${r.kind} ${r.ref}`.toLowerCase().includes(q));
  }, [rows, search]);

  const markPaid = (invoice: Invoice) => {
    setRows((all) => all.map((x) => (x.id === invoice.id ? { ...x, status: "Paid" } : x)));
    show(`${invoice.ref} marked as paid`);
  };

  const menu = (invoice: Invoice) => [
    ...(invoice.status !== "Paid"
      ? [
          { label: "Mark as paid", onClick: () => markPaid(invoice) },
          { label: "Send reminder", onClick: () => show(`Reminder sent to ${invoice.vendor}`) },
        ]
      : []),
    { label: "Download PDF", onClick: () => show(`Downloading ${invoice.ref}`) },
  ];

  return (
    <>
      <Segmented items={financeTabs} value="Invoices" />
      <InvoiceSummary />
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          empty="No matching invoices"
          paging={{ page, onChange: setPage, pageSize: 5 }}
          summary={(shown, total) => `Showing ${shown} of ${search ? total : invoiceTotal} invoices`}
          actions={(r) => <RowActions items={menu(r)} />}
        />
        <RefundRequests />
      </div>
      {toast}
    </>
  );
}
