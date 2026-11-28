"use client";

import { useMemo, useState } from "react";
import { Eye, PauseCircle, PencilLine, PlayCircle } from "lucide-react";
import {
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
  services as seed,
  type Service,
  type ServiceStatus,
} from "../data/services";
import { PauseServiceDialog } from "./pause-service-dialog";

const PAGE_SIZE = 6;
const STATUS_TABS: ServiceStatus[] = ["Live", "Pending review", "Paused"];

const columns: Column<Service>[] = [
  {
    header: "Service",
    cell: (s) => <PrimaryCell title={s.name} sub={`${s.type === "Flight" ? "Fare class" : s.type} · ${s.code}`} href={`/vendor/services/${s.id}`} />,
    className: "min-w-[220px]",
  },
  { header: "Type", cell: (s) => s.type, className: "text-ink-tertiary" },
  { header: "Destinations", cell: (s) => s.destinations, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Commission", cell: (s) => formatRate(s.rate), className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Reservations", cell: (s) => s.reservations, className: "text-[16px] font-semibold" },
  { header: "Status", cell: (s) => <Pill tone={STATUS_TONE[s.status]}>{s.status}</Pill> },
];

export function ServiceList() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [rows, setRows] = useState<Service[]>(seed);
  const [status, setStatus] = useState("All");
  const [type, setType] = useState<string>(TYPE_FILTERS[0]);
  const [page, setPage] = useState(1);
  const [pausing, setPausing] = useState<Service | null>(null);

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

  const changeStatus = (service: Service, next: ServiceStatus, message: string) => {
    setRows((r) => r.map((s) => (s.id === service.id ? { ...s, status: next } : s)));
    show(message);
  };

  function menuFor(s: Service): MenuItem[] {
    const items: MenuItem[] = [
      { label: "View service", icon: Eye, href: `/vendor/services/${s.id}` },
      { label: "Edit service", icon: PencilLine, href: `/vendor/services/${s.id}/edit` },
    ];
    if (s.status === "Live") items.push({ label: "Pause service", icon: PauseCircle, danger: true, onClick: () => setPausing(s) });
    if (s.status === "Paused") {
      items.push({ label: "Resume service", icon: PlayCircle, onClick: () => changeStatus(s, "Live", `${s.name} is live again`) });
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
          changeStatus(s, "Paused", `${s.name} paused`);
        }}
      />
      {toast}
    </PageBody>
  );
}
