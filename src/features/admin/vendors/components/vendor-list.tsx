"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ClipboardCheck, Eye, PauseCircle, PlayCircle, Settings } from "lucide-react";
import {
  DataTable,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  StatCard,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  TOTAL_VENDORS,
  VENDOR_FILTERS,
  eur,
  pct,
  vendorStats,
  vendors as seed,
  type Vendor,
  type VendorStatus,
} from "@/features/admin/vendors/data/vendors";

const PAGE_SIZE = 6;

const STATUS_TONE: Record<VendorStatus, PillTone> = {
  Paid: "success",
  Invoiced: "neutral",
  Overdue: "error",
  "Free year": "brand",
  "Under review": "warning",
  Suspended: "neutral",
};

const FILTER_TABS = VENDOR_FILTERS.map((f) => ({ key: f, label: f }));

const columns: Column<Vendor>[] = [
  { header: "Vendor", cell: (v) => <PrimaryCell title={v.name} sub={v.type} href={`/vendors/${v.id}`} />, className: "min-w-[220px]" },
  { header: "Category", cell: (v) => v.category, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Rate", cell: (v) => pct(v.rate), className: "text-ink-tertiary" },
  { header: "Annual fee", cell: (v) => eur(v.fee), className: "text-ink-tertiary" },
  { header: "Commissions owed", cell: (v) => eur(v.owed), className: "text-[16px] font-semibold" },
  { header: "Status", cell: (v) => <Pill tone={STATUS_TONE[v.status]}>{v.status}</Pill> },
];

export function VendorList() {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const [rows, setRows] = useState<Vendor[]>(seed);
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

  const setStatus = (id: string, status: VendorStatus) =>
    setRows((r) => r.map((v) => (v.id === id ? { ...v, status } : v)));

  function menuFor(v: Vendor): MenuItem[] {
    const open = () => router.push(`/vendors/${v.id}`);
    const items: MenuItem[] = [
      { label: "View vendor", icon: Eye, onClick: open },
      v.status === "Under review"
        ? { label: "Review application", icon: ClipboardCheck, onClick: open }
        : { label: "Edit terms", icon: Settings, onClick: open },
    ];
    if (v.status === "Suspended") {
      items.push({ label: "Reinstate", icon: PlayCircle, onClick: () => setStatus(v.id, "Invoiced") });
    } else if (v.status !== "Under review") {
      items.push({ label: "Suspend", icon: PauseCircle, danger: true, onClick: () => setStatus(v.id, "Suspended") });
    }
    return items;
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 pb-10 pt-8 md:px-8">
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {vendorStats.map((s) => (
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
        summary={(shown, total) =>
          `Showing ${shown} of ${filter === "All" && !search ? TOTAL_VENDORS : total} vendors`
        }
        actions={(v) => <RowActions viewHref={`/vendors/${v.id}`} viewLabel="View vendor" items={menuFor(v)} />}
      />
    </div>
  );
}
