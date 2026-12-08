"use client";

import { Clock, Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  DetailsModal,
  Pill,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type PillTone,
} from "@/components/ui";
import type { Provider, ProviderStatus } from "./types";
import { useProviderActions } from "./use-provider-actions";
import { ProviderOverview } from "./provider-overview";

const PAGE_SIZE = 5;

const statusTone: Record<ProviderStatus, PillTone> = {
  Active: "success",
  Onboarding: "neutral",
  Paused: "error",
};

const columns: Column<Provider>[] = [
  { header: "Provider", cell: (p) => <PrimaryCell title={p.name} sub={p.region} /> },
  { header: "Listings", className: "text-ink-tertiary", cell: (p) => `${p.listings} listings` },
  { header: "Model", className: "text-ink-tertiary", cell: (p) => p.model },
  { header: "Commission", className: "text-ink-tertiary", cell: (p) => p.commission },
  { header: "Settlement due", className: "text-[16px] font-semibold", cell: (p) => p.settlement },
  { header: "Status", cell: (p) => <Pill tone={statusTone[p.status]}>{p.status}</Pill> },
];

export function ProviderList({ providers }: { providers: Provider[] }) {
  const { search } = useGlobalSearch();
  const { setProviderPaused } = useProviderActions();
  const [items, setItems] = useSyncedState<Provider[]>(providers);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Provider | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? items.filter((p) => `${p.name} ${p.region} ${p.model}`.toLowerCase().includes(q)) : items;
  }, [items, search]);

  const togglePause = async (p: Provider) => {
    const paused = p.status === "Paused";
    const res = await setProviderPaused(p.id, !paused);
    if (!res.ok) return show(res.error);
    setItems((list) => list.map((x) => (x.id === p.id ? { ...x, status: paused ? "Active" : "Paused" } : x)));
    show(paused ? `${p.name} resumed.` : `${p.name} paused. They cannot sign in until resumed.`);
  };

  return (
    <>
      <ProviderOverview providers={items} />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(p) => p.id}
        empty="No providers match your search."
        noun="providers"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(p) => (
          <RowActions
            viewLabel={`View ${p.name}`}
            onView={() => setViewing(p)}
            menuLabel={`More actions for ${p.name}`}
            items={[
              { label: "View provider", icon: Eye, onClick: () => setViewing(p) },
              {
                label: p.status === "Paused" ? "Resume provider" : "Pause provider",
                icon: Clock,
                onClick: () => togglePause(p),
              },
            ]}
          />
        )}
      />

      {viewing && (
        <DetailsModal
          title={viewing.name}
          onClose={() => setViewing(null)}
          rows={[
            { label: "Region", value: viewing.region },
            { label: "Listings", value: `${viewing.listings} listings` },
            { label: "Commercial model", value: viewing.model },
            { label: "Commission", value: viewing.commission },
            { label: "Settlement due", value: viewing.settlement },
            { label: "Status", value: viewing.status },
          ]}
        />
      )}
      {toast}
    </>
  );
}
