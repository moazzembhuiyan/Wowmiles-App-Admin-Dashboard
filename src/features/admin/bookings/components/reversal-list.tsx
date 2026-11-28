"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type PillTone,
} from "@/components/ui";
import {
  reversals,
  reversalTabs,
  type Reversal,
  type ReversalStatus,
} from "@/features/admin/bookings/data/booking";
import { BackLink, WarningBanner } from "./booking-parts";
import { MobileSearch } from "./mobile-search";
import { money, ReversalDialog } from "./reversal-dialog";

type Tab = (typeof reversalTabs)[number]["label"];

const ALL_SUPPLIERS = "All suppliers";
const SUPPLIER_OPTIONS = [ALL_SUPPLIERS, ...Array.from(new Set(reversals.map((r) => r.supplier))).sort()];

const statusTone: Record<ReversalStatus, PillTone> = {
  "To process": "error",
  "Nothing to recover": "neutral",
  "Partly recovered": "warning",
  Completed: "success",
};

/** "Nothing to recover" reversals still need processing, so they sit under "To process". */
const tabOf = (status: ReversalStatus): Tab => (status === "Nothing to recover" ? "To process" : status);

/** Tab badges show the ledger-wide totals, adjusted by processing done in this session. */
const initialCounts = Object.fromEntries(
  reversalTabs.map((t) => [t.label, reversals.filter((r) => tabOf(r.status) === t.label).length]),
) as Record<Tab, number>;

const columns: Column<Reversal>[] = [
  { header: "Reservation", cell: (r) => <PrimaryCell title={r.id} sub={r.agency} /> },
  { header: "Supplier", cell: (r) => r.supplier, className: "text-ink-tertiary" },
  { header: "Miles issued", cell: (r) => r.issued, className: "text-ink-tertiary" },
  { header: "Still unspent", cell: (r) => r.unspent, className: "text-ink-tertiary" },
  { header: "Credit to supplier", cell: (r) => money(r.credit), className: "text-ink-tertiary" },
  { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
];

export function ReversalList() {
  const { search } = useGlobalSearch();
  const [tab, setTab] = useState<Tab>("To process");
  const [rows, setRows] = useState<Reversal[]>(reversals);
  const [page, setPage] = useState(1);
  const [supplier, setSupplier] = useState(ALL_SUPPLIERS);
  const [viewing, setViewing] = useState<Reversal | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        tabOf(r.status) === tab &&
        (supplier === ALL_SUPPLIERS || r.supplier === supplier) &&
        (!q || `${r.id} ${r.agency} ${r.supplier}`.toLowerCase().includes(q)),
    );
  }, [rows, tab, supplier, search]);

  const tabCount = ({ label, count }: (typeof reversalTabs)[number]) =>
    count + rows.filter((r) => tabOf(r.status) === label).length - initialCounts[label];

  const process = (r: Reversal) => {
    const status: ReversalStatus = r.unspent < r.issued ? "Partly recovered" : "Completed";
    setRows((all) => all.map((x) => (x.id === r.id ? { ...x, status } : x)));
    setViewing(null);
    show(`Reversal for ${r.id} processed. ${money(r.credit)} credited to ${r.supplier}.`);
  };

  return (
    <PageBody className="gap-5">
      <BackLink href="/bookings">All reservations</BackLink>
      <MobileSearch placeholder="Search…" label="Search reversals" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Reversal status"
          value={tab}
          onChange={(key) => {
            setTab(key as Tab);
            setPage(1);
          }}
          tabs={reversalTabs.map((t) => ({ key: t.label, label: t.label, count: tabCount(t) }))}
        />
        <FilterMenu
          heading="Supplier"
          options={SUPPLIER_OPTIONS}
          value={supplier}
          onChange={(value) => {
            setSupplier(value);
            setPage(1);
          }}
        />
      </div>

      <WarningBanner>
        Agents keep miles they have already spent. Only unspent miles are reversed, so the supplier is not credited
        for the rest.
      </WarningBanner>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty="No reversals match"
        noun="reversals"
        paging={{ page, onChange: setPage, pageSize: 6 }}
        actions={(r) => <RowActions onView={() => setViewing(r)} viewLabel={`View ${r.id}`} />}
      />

      {viewing && <ReversalDialog reversal={viewing} onClose={() => setViewing(null)} onProcess={() => process(viewing)} />}
      {toast}
    </PageBody>
  );
}
