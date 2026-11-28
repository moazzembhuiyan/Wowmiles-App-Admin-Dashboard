"use client";

import { useMemo, useState } from "react";
import { Copy, Download, ReceiptText } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  Button,
  DataTable,
  DetailsModal,
  FilterMenu,
  LinkButton,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { formatEur } from "@/lib/format-eur";
import { INVOICE_KINDS, invoices, paymentReference, type Invoice } from "../data/invoices";

const PAGE_SIZE = 6;
const KIND_FILTERS = ["All types", ...INVOICE_KINDS];

const columns: Column<Invoice>[] = [
  { header: "Invoice", cell: (i) => <PrimaryCell title={i.id} sub={i.kind} />, className: "min-w-[180px]" },
  { header: "Issued", cell: (i) => i.issued, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "What for", cell: (i) => i.description, className: "text-ink-tertiary" },
  { header: "Amount", cell: (i) => formatEur(i.amount), className: "text-[16px] font-semibold" },
  {
    header: "Status",
    cell: (i) => <Pill tone={i.due ? "warning" : "success"}>{i.due ?? "Paid"}</Pill>,
  },
];

export function InvoiceList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [status, setStatus] = useState("All");
  const [kind, setKind] = useState(KIND_FILTERS[0]);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Invoice | null>(null);

  const tabs = [
    { key: "All", label: "All", count: invoices.length },
    { key: "Open", label: "Open", count: invoices.filter((i) => i.due).length },
    { key: "Paid", label: "Paid", count: invoices.filter((i) => !i.due).length },
  ];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return invoices.filter(
      (i) =>
        (status === "All" || (status === "Open") === !!i.due) &&
        (kind === KIND_FILTERS[0] || i.kind === kind) &&
        (!q || [i.id, i.description].some((v) => v.toLowerCase().includes(q))),
    );
  }, [status, kind, search]);

  const reset = (set: (value: string) => void) => (value: string) => {
    set(value);
    setPage(1);
  };

  const download = (i: Invoice) => show(`Downloading ${i.id}`);

  function copyReference(i: Invoice) {
    navigator.clipboard?.writeText(paymentReference(i)).then(
      () => show("Payment reference copied"),
      () => show(`Payment reference: ${paymentReference(i)}`),
    );
  }

  const menuFor = (i: Invoice): MenuItem[] => [
    { label: "Download PDF", icon: Download, onClick: () => download(i) },
    { label: "Copy payment reference", icon: Copy, onClick: () => copyReference(i) },
  ];

  return (
    <>
      <PageMeta
        title="Invoices"
        subtitle="Subscription fees and monthly commission bills"
        actions={
          <>
            <LinkButton href="/vendor/subscription/billing" variant="secondary">
              <ReceiptText size={16} />
              <span className="hidden sm:inline">Billing details</span>
            </LinkButton>
            <Button variant="primary" onClick={() => show(`Preparing ${filtered.length} invoices`)} disabled={filtered.length === 0}>
              <Download size={16} />
              <span className="hidden sm:inline">Download all</span>
            </Button>
          </>
        }
      />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs tabs={tabs} value={status} label="Invoice status" onChange={reset(setStatus)} />
          <FilterMenu heading="Invoice type" options={KIND_FILTERS} value={kind} onChange={reset(setKind)} />
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(i) => i.id}
          empty="No matching invoices"
          noun="invoices"
          paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
          actions={(i) => (
            <RowActions viewLabel="View invoice" onView={() => setViewing(i)} items={menuFor(i)} />
          )}
        />
      </PageBody>

      <DetailsModal
        open={viewing !== null}
        title={viewing?.id ?? "Invoice"}
        onClose={() => setViewing(null)}
        rows={
          viewing
            ? [
                { label: "Type", value: viewing.kind },
                { label: "Issued", value: viewing.issued },
                { label: "What for", value: viewing.description },
                { label: "Amount", value: formatEur(viewing.amount) },
                { label: "Status", value: viewing.due ?? "Paid" },
                { label: "Payment reference", value: paymentReference(viewing) },
              ]
            : []
        }
      />
      {toast}
    </>
  );
}
