"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Eye, PauseCircle, PencilLine, PlayCircle, Send, Trash2 } from "lucide-react";
import {
  ConfirmModal,
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  STATUS_TONE,
  TYPE_FILTERS,
  formatRate,
  type Service,
  type ServiceStatus,
} from "./services";
import { useServiceActions } from "./actions";
import { PauseServiceDialog } from "./pause-service-dialog";

const PAGE_SIZE = 6;
const STATUS_TABS: ServiceStatus[] = ["Live", "Pending review", "Paused", "Draft"];

const columns: Column<Service>[] = [
  {
    header: "Service",
    cell: (s) => <PrimaryCell title={s.name} sub={`${s.type === "Flight" ? "Fare class" : s.type} · ${s.code}`} href={`/vendor/services/${s.id}`} />,
    className: "min-w-[220px]",
  },
  { header: "Type", cell: (s) => s.type, className: "text-ink-tertiary" },
  { header: "Destinations", cell: (s) => s.destinations, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Commission", cell: (s) => formatRate(s.rate), className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Status", cell: (s) => <Pill tone={STATUS_TONE[s.status]}>{s.status}</Pill> },
];

export function ServiceList({ services: rows }: { services: Service[] }) {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const { deleteService, pauseService, resumeService, submitService } = useServiceActions();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [status, setStatus] = useState("All");
  const [type, setType] = useState<string>(TYPE_FILTERS[0]);
  const [page, setPage] = useState(1);
  const [pausing, setPausing] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState<Service | null>(null);

  const tabs = useMemo(
    () => [
      { key: "All", label: "All", count: rows.length },
      ...STATUS_TABS.map((s) => ({ key: s, label: s, count: rows.filter((r) => r.status === s).length })),
    ],
    [rows],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (s) =>
        (status === "All" || s.status === status) &&
        (type === TYPE_FILTERS[0] || s.type === type) &&
        (!q || [s.name, s.code].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, status, type, search]);

  const act = (call: () => Promise<{ ok: boolean; error?: string }>, message: string) =>
    startTransition(async () => {
      const result = await call();
      if (result.ok) {
        show(message);
        router.refresh();
      } else show(result.error ?? "Something went wrong");
    });

  function menuFor(s: Service): MenuItem[] {
    const items: MenuItem[] = [
      { label: "View service", icon: Eye, href: `/vendor/services/${s.id}` },
      { label: "Edit service", icon: PencilLine, href: `/vendor/services/${s.id}/edit` },
    ];
    if (s.status === "Live") items.push({ label: "Pause service", icon: PauseCircle, danger: true, onClick: () => setPausing(s) });
    if (s.status === "Paused") {
      items.push({ label: "Resume service", icon: PlayCircle, onClick: () => act(() => resumeService(s.id), `${s.name} is live again`) });
    }
    if (s.status === "Draft") {
      items.push({ label: "Submit for review", icon: Send, onClick: () => act(() => submitService(s.id), `${s.name} sent for review`) });
    }
    if (s.status === "Draft" || s.status === "Paused") {
      items.push({ label: "Delete service", icon: Trash2, danger: true, onClick: () => setDeleting(s) });
    }
    return items;
  }

  const reset = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <PageBody className="gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs tabs={tabs} value={status} label="Service status" onChange={reset(setStatus)} />
        <FilterMenu heading="Service type" options={[...TYPE_FILTERS]} value={type} onChange={reset(setType)} />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(s) => s.id}
        empty="No matching services"
        noun="services"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(s) => (
          <RowActions viewHref={`/vendor/services/${s.id}`} viewLabel="View service" items={menuFor(s)} />
        )}
      />

      <PauseServiceDialog
        service={pausing}
        onCancel={() => setPausing(null)}
        onConfirm={(s) => {
          setPausing(null);
          act(() => pauseService(s.id), `${s.name} paused`);
        }}
      />
      {deleting && (
        <ConfirmModal
          danger
          title="Delete service?"
          body={`${deleting.name} is deleted for good. This cannot be undone.`}
          confirmLabel="Delete service"
          onCancel={() => setDeleting(null)}
          onConfirm={() => {
            const target = deleting;
            setDeleting(null);
            act(() => deleteService(target.id), `${target.name} deleted`);
          }}
        />
      )}
      {toast}
    </PageBody>
  );
}
