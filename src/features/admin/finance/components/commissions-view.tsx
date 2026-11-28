"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import {
  commissions as seed,
  commissionTotal,
  financeTabs,
  type CommissionCategory,
} from "@/features/admin/finance/data/finance";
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

export function CommissionsView() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState(seed);
  const [page, setPage] = useState(1);
  const [target, setTarget] = useState<CommissionCategory | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => !q || `${r.category} ${r.sampleVendor}`.toLowerCase().includes(q));
  }, [rows, search]);

  return (
    <>
      <Segmented items={financeTabs} value="Commissions" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty="No matching categories"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${search ? total : commissionTotal} categories`}
        actions={(r) => (
          <RowActions
            viewLabel="Override rate"
            onView={() => setTarget(r)}
            items={[
              { label: "Override a vendor rate", onClick: () => setTarget(r) },
              { label: "Edit default rate", onClick: () => show(`Default rate for ${r.category} is managed in Settings`) },
            ]}
          />
        )}
      />
      {target && (
        <OverrideDialog
          row={target}
          onClose={() => setTarget(null)}
          onSave={(rate) => {
            setRows((all) => all.map((x) => (x.id === target.id ? { ...x, overrides: x.overrides + 1 } : x)));
            show(`Override of ${rate} saved for ${target.sampleVendor}`);
            setTarget(null);
          }}
        />
      )}
      {toast}
    </>
  );
}
