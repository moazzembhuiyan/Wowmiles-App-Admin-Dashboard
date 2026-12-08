"use client";

import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import { useSetCategoryRateMutation } from "@/redux/api/financeApi";
import { financeTabs, type CommissionCategory } from "../_data/finance";
import { PAGE_LIMIT } from "@/lib/paging";
import { useSyncedState } from "@/lib/use-synced-state";
import { earnPer1000Eur, rateError } from "./mappers";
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
  const [setCategoryRate] = useSetCategoryRateMutation();
  const [rows, setRows] = useSyncedState(seed);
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
            try {
              await setCategoryRate({ id: target.id, earnPer1000Eur: earnPer1000Eur(rate), reason }).unwrap();
            } catch (err) {
              return rateError(err);
            }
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
