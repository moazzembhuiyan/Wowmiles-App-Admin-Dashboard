"use client";

import { useMemo } from "react";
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
import { useUrlParams } from "@/lib/use-url-params";
import type { VendorSummary } from "./mappers";
import { VENDOR_FILTERS, pct, type Vendor, type VendorStatus } from "./types";
import { useVendorActions } from "./use-vendor-actions";

const STATUS_TONE: Record<VendorStatus, PillTone> = {
  Active: "success",
  "Under review": "warning",
  Suspended: "neutral",
};

const FILTER_TABS = VENDOR_FILTERS.map((f) => ({ key: f, label: f }));

const columns: Column<Vendor>[] = [
  { header: "Vendor", cell: (v) => <PrimaryCell title={v.name} sub={v.type} href={`/admin/vendors/${v.id}`} />, className: "min-w-[220px]" },
  { header: "Category", cell: (v) => v.category, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Rate", cell: (v) => pct(v.rate), className: "text-ink-tertiary" },
  { header: "Country", cell: (v) => v.country, className: "text-ink-tertiary" },
  { header: "Status", cell: (v) => <Pill tone={STATUS_TONE[v.status]}>{v.status}</Pill> },
];

export function VendorList({
  vendors,
  summary,
  tab,
  total,
}: {
  vendors: Vendor[];
  summary: VendorSummary;
  tab: string;
  total: number;
}) {
  const router = useRouter();
  const { setVendorStatus } = useVendorActions();
  const { set } = useUrlParams();
  const { toast, show } = useToast();
  const [rows, setRows] = useSyncedState<Vendor[]>(vendors);

  // Totals come from the server (all vendors); the loaded page only adjusts them after a local status change.
  const stats = useMemo(() => {
    const changed = (to: VendorStatus) => rows.filter((v) => v.status === to && vendors.find((o) => o.id === v.id)?.status !== to).length;
    const left = (from: VendorStatus) => rows.filter((v) => v.status !== from && vendors.find((o) => o.id === v.id)?.status === from).length;
    const active = summary.active + changed("Active") - left("Active");
    return [
      { label: "Active vendors", value: String(active), sub: "live in the directory" },
      { label: "Under review", value: String(summary.underReview + changed("Under review") - left("Under review")), sub: "applications to verify" },
      { label: "Rate requests", value: String(summary.pendingRates), sub: "waiting for a decision" },
      { label: "Average rate", value: `${summary.averageRatePct.toFixed(2)}%`, sub: "across active vendors" },
    ];
  }, [rows, vendors, summary]);

  const setStatus = async (v: Vendor, status: VendorStatus) => {
    const res = await setVendorStatus(v.id, status === "Active" ? "active" : "hidden");
    if (!res.ok) return show(res.error);
    setRows((r) => r.map((x) => (x.id === v.id ? { ...x, status } : x)));
  };

  function menuFor(v: Vendor): MenuItem[] {
    const open = () => router.push(`/admin/vendors/${v.id}`);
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
        value={tab}
        label="Vendor status"
        onChange={(key) => set({ tab: key === "All" ? undefined : key })}
      />

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(v) => v.id}
        empty="No matching vendors"
        summary={(shown) => `Showing ${shown} of ${total} vendors`}
        actions={(v) => <RowActions viewHref={`/admin/vendors/${v.id}`} viewLabel="View vendor" items={menuFor(v)} />}
      />
      {toast}
    </div>
  );
}
