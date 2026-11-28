"use client";

import { PauseCircle, PlayCircle } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  DetailsModal,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import {
  DESTINATION_FILTERS,
  type Destination,
  type DestinationStatus,
} from "@/features/vendor/profile/data/destinations";
import { setDestinationStatus } from "@/features/vendor/profile/actions";
import { ProfileTabs } from "./profile-tabs";

const PAGE_SIZE = 6;

const columns: Column<Destination>[] = [
  { header: "Destination", cell: (d) => <PrimaryCell title={d.name} sub={d.code} />, className: "min-w-[200px]" },
  { header: "Type", cell: (d) => d.type, className: "text-ink-tertiary" },
  {
    header: "Status",
    cell: (d) => <Pill tone={d.status === "Live" ? "success" : "warning"}>{d.status}</Pill>,
  },
];

/** Where agents can book the vendor, with the option to pause a destination. */
export function DestinationsList({ destinations: rows }: { destinations: Destination[] }) {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [, startTransition] = useTransition();
  const [filter, setFilter] = useState<(typeof DESTINATION_FILTERS)[number]>("All");
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Destination | null>(null);
  const [pausing, setPausing] = useState<Destination | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (d) =>
        (filter === "All" || d.status === filter) &&
        (!q || [d.name, d.code].some((s) => s.toLowerCase().includes(q))),
    );
  }, [rows, filter, search]);

  const tabs = DESTINATION_FILTERS.map((f) => ({
    key: f,
    label: f,
    count: f === "All" ? rows.length : rows.filter((d) => d.status === f).length,
  }));

  const setStatus = (destination: Destination, status: DestinationStatus) => {
    startTransition(async () => {
      const res = await setDestinationStatus(destination.code, status);
      if (!res.ok) return show(res.error);
      show(status === "Live" ? `${destination.name} is live again` : `${destination.name} paused`);
    });
  };

  const menuFor = (d: Destination): MenuItem[] =>
    d.status === "Live"
      ? [{ label: "Pause destination", icon: PauseCircle, danger: true, onClick: () => setPausing(d) }]
      : [{ label: "Resume destination", icon: PlayCircle, onClick: () => setStatus(d, "Live") }];

  return (
    <PageBody>
      <ProfileTabs active="Destinations" />
      <PillTabs
        tabs={tabs}
        value={filter}
        label="Destination status"
        onChange={(key) => {
          setFilter(key as typeof filter);
          setPage(1);
        }}
      />
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(d) => d.id}
        empty="No matching destinations"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(d) => (
          <RowActions onView={() => setViewing(d)} viewLabel={`View ${d.name}`} items={menuFor(d)} />
        )}
      />
      <DetailsModal
        open={viewing !== null}
        title={viewing?.name ?? ""}
        onClose={() => setViewing(null)}
        rows={
          viewing
            ? [
                { label: "Airport code", value: viewing.code },
                { label: "Type", value: viewing.type },
                { label: "Status", value: viewing.status },
              ]
            : []
        }
      />
      <ConfirmModal
        open={pausing !== null}
        title={`Pause ${pausing?.name ?? "destination"}?`}
        body="Agents will no longer see this destination or be able to register new reservations for it. Existing reservations are not affected."
        confirmLabel="Pause destination"
        danger
        onConfirm={() => {
          if (pausing) setStatus(pausing, "Paused");
          setPausing(null);
        }}
        onCancel={() => setPausing(null)}
      />
      {toast}
    </PageBody>
  );
}
