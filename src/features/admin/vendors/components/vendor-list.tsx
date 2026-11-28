"use client";

import { useMemo, useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Eye, PauseCircle, PlayCircle, Settings } from "lucide-react";
import {
  DataTable,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  StatCard,
  useToast,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { VENDOR_FILTERS, pct, type Vendor, type VendorStatus } from "@/features/admin/vendors/types";
import { setVendorStatus } from "@/features/admin/vendors/actions";

const PAGE_SIZE = 6;

const STATUS_TONE: Record<VendorStatus, PillTone> = {
  Active: "success",
  "Under review": "warning",
  Suspended: "neutral",
};

const FILTER_TABS = VENDOR_FILTERS.map((f) => ({ key: f, label: f }));

const columns: Column<Vendor>[] = [
  { header: "Vendor", cell: (v) => <PrimaryCell title={v.name} sub={v.type} href={`/vendors/${v.id}`} />, className: "min-w-[220px]" },
  { header: "Category", cell: (v) => v.category, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Rate", cell: (v) => pct(v.rate), className: "text-ink-tertiary" },
  { header: "Country", cell: (v) => v.country, className: "text-ink-tertiary" },
  { header: "Status", cell: (v) => <Pill tone={STATUS_TONE[v.status]}>{v.status}</Pill> },
];

export function VendorList({ vendors }: { vendors: Vendor[] }) {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useSyncedState<Vendor[]>(vendors);
  const [filter, setFilter] = useState<string>("All");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (v) =>
        (filter === "All" || v.status === filter) &&
        (!q || [v.name, v.type, v.category].some((s) => s.toLowerCase().includes(q))),
    );
  }, [rows, filter, search]);

  const stats = useMemo(() => {
    const active = rows.filter((v) => v.status === "Active");
    const avg = active.length ? active.reduce((s, v) => s + v.rate, 0) / active.length : 0;
    return [
      { label: "Active vendors", value: String(active.length), sub: "live in the directory" },
      { label: "Under review", value: String(rows.filter((v) => v.status === "Under review").length), sub: "applications to verify" },
      { label: "Rate requests", value: String(rows.filter((v) => v.pendingRate !== null).length), sub: "waiting for a decision" },
      { label: "Average rate", value: `${avg.toFixed(2)}%`, sub: "across active vendors" },
    ];
  }, [rows]);

  const setStatus = async (v: Vendor, status: VendorStatus) => {
    const res = await setVendorStatus(v.id, status === "Active" ? "active" : "hidden");
    if (!res.ok) return show(res.error);
    setRows((r) => r.map((x) => (x.id === v.id ? { ...x, status } : x)));
  };

  function menuFor(v: Vendor): MenuItem[] {
    const open = () => router.push(`/vendors/${v.id}`);
    const items: MenuItem[] = [
      { label: "View vendor", icon: Eye, onClick: open },
      v.status === "Under review"
        ? { label: "Review application", icon: ClipboardCheck, onClick: open }
        : { label: "Edit terms", icon: Settings, onClick: open },
    ];
    if (v.status === "Suspended") {
      items.push({ label: "Reinstate", icon: PlayCircle, onClick: () => setStatus(v, "Active") });
    } else if (v.status !== "Under review") {
      items.push({ label: "Suspend", icon: PauseCircle, danger: true, onClick: () => setStatus(v, "Suspended") });
    }
    return items;
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 pb-10 pt-8 md:px-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((s) => (
          <StatCard key={s.label} {...s} />
        ))}
      </div>

      <PillTabs
        tabs={FILTER_TABS}
        value={filter}
        label="Vendor status"
        onChange={(key) => {
          setFilter(key);
          setPage(1);
        }}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(v) => v.id}
        empty="No matching vendors"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        summary={(shown, total) => `Showing ${shown} of ${total} vendors`}
        actions={(v) => <RowActions viewHref={`/vendors/${v.id}`} viewLabel="View vendor" items={menuFor(v)} />}
      />
      {toast}
    </div>
  );
}
