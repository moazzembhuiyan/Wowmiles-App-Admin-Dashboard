"use client";

import { useMemo, useState } from "react";
import { REVERSAL_TABS, type ReversalTab } from "@/features/admin/bookings/types";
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
import { processReversal } from "@/features/admin/bookings/actions";
import type { Reversal, ReversalStatus } from "@/features/admin/bookings/types";
import { BackLink, WarningBanner } from "./booking-parts";
import { MobileSearch } from "./mobile-search";
import { money, ReversalDialog } from "./reversal-dialog";

type Tab = "To process" | "Partly recovered" | "Completed";
const TABS: Tab[] = ["To process", "Partly recovered", "Completed"];

const ALL_SUPPLIERS = "All suppliers";

const statusTone: Record<ReversalStatus, PillTone> = {
  "To process": "error",
  "Nothing to recover": "neutral",
  "Partly recovered": "warning",
  Completed: "success",
};

const TAB_OF = Object.fromEntries(Object.entries(REVERSAL_TABS).map(([k, v]) => [v, k])) as Record<Tab, ReversalTab>;

const columns: Column<Reversal>[] = [
  { header: "Reservation", cell: (r) => <PrimaryCell title={r.ref} sub={r.agency} /> },
  { header: "Supplier", cell: (r) => r.supplier, className: "text-ink-tertiary" },
  { header: "Miles issued", cell: (r) => r.issued, className: "text-ink-tertiary" },
  { header: "Taken back", cell: (r) => r.unspent, className: "text-ink-tertiary" },
  { header: "Credit to supplier", cell: (r) => money(r.credit), className: "text-ink-tertiary" },
  { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
];

export function ReversalList({ tab: tabKey, reversals: rows, counts }: { tab: ReversalTab; reversals: Reversal[]; counts: Record<Tab, number> }) {
  const SUPPLIER_OPTIONS = useMemo(
    () => [ALL_SUPPLIERS, ...Array.from(new Set(rows.map((r) => r.supplier))).sort()],
    [rows],
  );
  const { search } = useGlobalSearch();
  const tab: Tab = REVERSAL_TABS[tabKey];
  const [supplier, setSupplier] = useState(ALL_SUPPLIERS);
  const [viewing, setViewing] = useState<Reversal | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (supplier === ALL_SUPPLIERS || r.supplier === supplier) &&
        (!q || `${r.ref} ${r.agency} ${r.supplier}`.toLowerCase().includes(q)),
    );
  }, [rows, supplier, search]);

  const process = async (r: Reversal) => {
    if (!r.shortfallId) return;
    const res = await processReversal(r.shortfallId);
    if (!res.ok) return show(res.error);
    setViewing(null);
    show(`Reversal for ${r.ref} closed.`);
  };

  return (
    <PageBody className="gap-5">
      <BackLink href="/bookings">All reservations</BackLink>
      <MobileSearch placeholder="Search…" label="Search reversals" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Reversal status"
          value={tab}
          tabs={TABS.map((t) => ({ key: t, label: t, count: counts[t], href: `/bookings/reversals?tab=${TAB_OF[t]}` }))}
        />
        <FilterMenu
          heading="Supplier"
          options={SUPPLIER_OPTIONS}
          value={supplier}
          onChange={setSupplier}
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
        actions={(r) => <RowActions onView={() => setViewing(r)} viewLabel={`View ${r.ref}`} />}
      />

      {viewing && <ReversalDialog reversal={viewing} onClose={() => setViewing(null)} onProcess={() => process(viewing)} />}
      {toast}
    </PageBody>
  );
}
