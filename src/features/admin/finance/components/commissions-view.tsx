"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import { setCategoryRate } from "@/features/admin/finance/actions";
import { financeTabs, type CommissionCategory } from "@/features/admin/finance/data/finance";
import { PAGE_LIMIT } from "@/lib/paging";
import { OverrideDialog } from "./override-dialog";

function RateSource({ overrides }: { overrides: number }) {
  return overrides === 0 ? (
    <Pill tone="neutral">Category default</Pill>
  ) : (
    <Pill tone="success">
      {overrides} override{overrides > 1 ? "s" : ""}
    </Pill>
  );
}

const columns: Column<CommissionCategory>[] = [
  { header: "Category", cell: (r) => <span className="text-[16px] font-medium tracking-[-0.016px]">{r.category}</span> },
  { header: "Default rate", cell: (r) => <span className="text-ink-tertiary">{r.rate}</span> },
  { header: "Vendors", cell: (r) => <span className="text-ink-tertiary">{r.vendors}</span> },
  { header: "Commission YTD", cell: (r) => <span className="text-ink-tertiary">{r.ytd}</span> },
  { header: "Rate source", cell: (r) => <RateSource overrides={r.overrides} /> },
];

export function CommissionsView({ commissions: seed }: { commissions: CommissionCategory[] }) {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<CommissionCategory | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || r.category.toLowerCase().includes(q));
  }, [rows, search]);

  return (
    <>
      <Segmented items={financeTabs} value="Commissions" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty="No matching categories"
        paging={{ page, onChange: setPage, pageSize: PAGE_LIMIT }}
        summary={(shown, total) => `Showing ${shown} of ${total} categories`}
        actions={(r) => (
          <RowActions
            viewLabel="Edit default rate"
            onView={() => setTarget(r)}
            items={[{ label: "Edit default rate", onClick: () => setTarget(r) }]}
          />
        )}
      />
      {target && (
        <OverrideDialog
          row={target}
          onClose={() => setTarget(null)}
          onSave={async (rate, reason) => {
            const res = await setCategoryRate(target.id, Math.round(parseFloat(rate) * 100), reason);
            if (!res.ok) return res.error;
            setRows((all) => all.map((x) => (x.id === target.id ? { ...x, rate } : x)));
            show(`Default rate for ${target.category} set to ${rate}`);
            setTarget(null);
          }}
        />
      )}
      {toast}
    </>
  );
}
