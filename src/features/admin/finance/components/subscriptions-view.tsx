"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, Pill, PrimaryCell, RowActions, Segmented, useToast, type Column } from "@/components/ui";
import { financeTabs, plans, type Plan } from "@/features/admin/finance/data/finance";

const columns: Column<Plan>[] = [
  { header: "Plan", cell: (p) => <PrimaryCell title={p.name} sub={p.detail} href={`/finance/subscriptions/plans/${p.id}`} /> },
  { header: "Annual fee", cell: (p) => <span className="text-ink-tertiary">{p.fee}</span> },
  { header: "Suppliers", cell: (p) => <span className="text-ink-tertiary">{p.suppliers}</span> },
  { header: "Term", cell: (p) => <span className="text-ink-tertiary">{p.term}</span> },
  { header: "Status", cell: (p) => <Pill tone="success">{p.status}</Pill> },
];

export function SubscriptionsView() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const router = useRouter();
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return plans.filter((p) => !q || `${p.name} ${p.detail}`.toLowerCase().includes(q));
  }, [search]);

  return (
    <>
      <Segmented items={financeTabs} value="Subscriptions" />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(p) => p.id}
        empty="No matching plans"
        noun="plans"
        paging={{ page, onChange: setPage }}
        actions={(p) => (
          <RowActions
            viewHref={`/finance/subscriptions/plans/${p.id}`}
            viewLabel={`View ${p.name} plan`}
            items={[
              { label: "Edit plan", onClick: () => router.push(`/finance/subscriptions/plans/${p.id}`) },
              {
                label: "View supplier subscription",
                onClick: () => router.push(`/finance/subscriptions/${p.id === "airline" ? "emirates" : p.id}`),
              },
              { label: "Archive plan", danger: true, onClick: () => show(`${p.name} can only be archived once it has no suppliers`) },
            ]}
          />
        )}
      />
      {toast}
    </>
  );
}
