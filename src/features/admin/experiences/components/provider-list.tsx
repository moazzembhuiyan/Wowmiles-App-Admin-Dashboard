"use client";

import { CircleX, Clock, Eye, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  DetailsModal,
  Pill,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type PillTone,
} from "@/components/ui";
import { providers as seed, type Provider, type ProviderStatus } from "@/features/admin/experiences/data/experiences";
import { ProviderOverview } from "./provider-overview";

const PAGE_SIZE = 5;

const statusTone: Record<ProviderStatus, PillTone> = {
  Active: "success",
  "Photos missing": "warning",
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

export function ProviderList() {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const [items, setItems] = useState<Provider[]>(seed);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Provider | null>(null);
  const [removing, setRemoving] = useState<Provider | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? items.filter((p) => `${p.name} ${p.region} ${p.model}`.toLowerCase().includes(q)) : items;
  }, [items, search]);

  const togglePause = (p: Provider) => {
    const paused = p.status === "Paused";
    setItems((list) => list.map((x) => (x.id === p.id ? { ...x, status: paused ? "Active" : "Paused" } : x)));
    show(paused ? `${p.name} listings resumed.` : `${p.name} listings paused.`);
  };

  const confirmRemove = (p: Provider) => {
    setItems((list) => list.filter((x) => x.id !== p.id));
    show(`${p.name} removed.`);
    setRemoving(null);
  };

  return (
    <>
      <ProviderOverview />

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
              { label: "Edit model", icon: Settings, onClick: () => router.push("/experiences/new") },
              {
                label: p.status === "Paused" ? "Resume listings" : "Pause listings",
                icon: Clock,
                onClick: () => togglePause(p),
              },
              { label: "Remove provider", icon: CircleX, danger: true, onClick: () => setRemoving(p) },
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
      {removing && (
        <ConfirmModal
          title="Remove provider"
          danger
          confirmLabel="Remove provider"
          body={`${removing.name} and its ${removing.listings} listings will no longer be visible to agents. Pending settlements stay payable.`}
          onCancel={() => setRemoving(null)}
          onConfirm={() => confirmRemove(removing)}
        />
      )}
      {toast}
    </>
  );
}
