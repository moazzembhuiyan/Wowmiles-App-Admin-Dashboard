"use client";

import { Check, Eye, X } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  FilterMenu,
  PageBody,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import {
  eur,
  isOpen,
  milesFor,
  reservations,
  type Reservation,
  type ReservationStatus,
} from "../data/reservations";
import { DecisionDialogs, type DecisionState } from "./decision-dialogs";
import { ReservationStatusPill } from "./reservation-status";

type Tab = "awaiting" | "Confirmed" | "Rejected" | "Cancelled";

const TABS: { key: Tab; label: string; matches: (s: ReservationStatus) => boolean }[] = [
  { key: "awaiting", label: "Awaiting you", matches: isOpen },
  { key: "Confirmed", label: "Confirmed", matches: (s) => s === "Confirmed" },
  { key: "Rejected", label: "Rejected", matches: (s) => s === "Rejected" },
  { key: "Cancelled", label: "Cancelled", matches: (s) => s === "Cancelled" },
];

const ALL_SERVICES = "All services";
const SERVICES = [ALL_SERVICES, ...Array.from(new Set(reservations.map((r) => r.service))).sort()];
const PAGE_SIZE = 7;

const milesLabel = (r: Reservation) => {
  if (r.status === "Rejected") return "None";
  const miles = milesFor(r.value);
  return r.status === "Cancelled" ? `−${miles}` : String(miles);
};

export function ReservationList() {
  const { search } = useGlobalSearch();
  const [statuses, setStatuses] = useState<Record<string, ReservationStatus>>({});
  const [tab, setTab] = useState<Tab>("awaiting");
  const [service, setService] = useState(ALL_SERVICES);
  const [page, setPage] = useState(1);
  const [decision, setDecision] = useState<DecisionState | null>(null);
  const { toast, show } = useToast();

  const rows = useMemo(() => reservations.map((r) => ({ ...r, status: statuses[r.id] ?? r.status })), [statuses]);
  const active = TABS.find((t) => t.key === tab) ?? TABS[0];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        active.matches(r.status) &&
        (service === ALL_SERVICES || r.service === service) &&
        (!q || `${r.id} ${r.agency} ${r.service} ${r.flight}`.toLowerCase().includes(q)),
    );
  }, [rows, active, service, search]);

  const resolve = (r: Reservation, status: ReservationStatus, message: string) => {
    setStatuses((s) => ({ ...s, [r.id]: status }));
    setDecision(null);
    show(message);
  };

  const menuFor = (r: Reservation): MenuItem[] => [
    { label: "View reservation", icon: Eye, href: `/vendor/reservations/${r.id}` },
    ...(r.status === "Awaiting you"
      ? [
          { label: "Confirm reservation", icon: Check, onClick: () => setDecision({ kind: "confirm", reservation: r }) },
          { label: "Reject", icon: X, danger: true, onClick: () => setDecision({ kind: "reject", reservation: r }) },
        ]
      : []),
  ];

  const columns: Column<Reservation>[] = [
    {
      header: "Reservation",
      cell: (r) => <PrimaryCell title={r.id} sub={`${r.flight} · registered ${r.registered}`} href={`/vendor/reservations/${r.id}`} />,
    },
    { header: "Agency", cell: (r) => r.agency },
    { header: "Service", cell: (r) => r.service },
    { header: "Booking value", cell: (r) => eur(r.value) },
    { header: "Miles", cell: milesLabel },
    { header: "Status", cell: (r) => <ReservationStatusPill status={r.status} /> },
  ];

  return (
    <PageBody className="gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Reservation status"
          value={tab}
          onChange={(key) => {
            setTab(key as Tab);
            setPage(1);
          }}
          tabs={TABS.map((t) => ({
            key: t.key,
            label: t.label,
            count: rows.filter((r) => t.matches(r.status)).length,
          }))}
        />
        <FilterMenu
          heading="Service"
          options={SERVICES}
          value={service}
          onChange={(value) => {
            setService(value);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty={tab === "awaiting" ? "Nothing is waiting on you" : "No reservations here"}
        actions={(r) => <RowActions viewHref={`/vendor/reservations/${r.id}`} viewLabel={`View ${r.id}`} items={menuFor(r)} menuLabel={`Actions for ${r.id}`} />}
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        noun="reservations"
      />

      <DecisionDialogs
        decision={decision}
        onClose={() => setDecision(null)}
        onConfirm={(r) => resolve(r, "Confirmed", `${r.id} confirmed and ${milesFor(r.value)} miles released.`)}
        onReject={(r) => resolve(r, "Rejected", `${r.id} rejected. The agent has been told why.`)}
      />
      {toast}
    </PageBody>
  );
}
