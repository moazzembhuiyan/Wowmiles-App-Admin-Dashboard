"use client";

import { Check, Eye, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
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
import { confirmReservation, rejectReservation } from "../actions";
import type { ReservationTab } from "../api";
import { eur, type RejectInput, type Reservation, type ReservationStatus } from "../types";
import { DecisionDialogs, type DecisionState } from "./decision-dialogs";
import { ReservationStatusPill } from "./reservation-status";

const TABS: { key: ReservationTab; label: string }[] = [
  { key: "awaiting", label: "Awaiting you" },
  { key: "confirmed", label: "Confirmed" },
  { key: "rejected", label: "Rejected" },
  { key: "cancelled", label: "Cancelled" },
];

const ALL_SERVICES = "All services";

const milesLabel = (r: Reservation) => {
  if (r.status === "Rejected") return "None";
  const miles = r.miles;
  return r.status === "Cancelled" ? `−${miles}` : String(miles);
};

type ReservationListProps = {
  /** The current server page for `tab`. */
  reservations: Reservation[];
  tab: ReservationTab;
  /** Count per tab, from the backend. */
  counts: Record<ReservationTab, number>;
  pager?: ReactNode;
};

export function ReservationList({ reservations, tab, counts, pager }: ReservationListProps) {
  const router = useRouter();
  const services = useMemo(() => [ALL_SERVICES, ...Array.from(new Set(reservations.map((r) => r.service))).sort()], [reservations]);
  const { search } = useGlobalSearch();
  const [statuses, setStatuses] = useState<Record<string, ReservationStatus>>({});
  const [service, setService] = useState(ALL_SERVICES);
  const [decision, setDecision] = useState<DecisionState | null>(null);
  const { toast, show } = useToast();

  const rows = useMemo(() => reservations.map((r) => ({ ...r, status: statuses[r.id] ?? r.status })), [reservations, statuses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (service === ALL_SERVICES || r.service === service) &&
        (!q || `${r.id} ${r.agency} ${r.service} ${r.flight}`.toLowerCase().includes(q)),
    );
  }, [rows, service, search]);

  const resolve = async (r: Reservation, status: ReservationStatus, message: string, call: () => ReturnType<typeof confirmReservation>) => {
    const result = await call();
    if (!result.ok) return show(result.error);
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
          onChange={(key) => router.push(key === "awaiting" ? "/vendor/reservations" : `/vendor/reservations?tab=${key}`)}
          tabs={TABS.map((t) => ({ key: t.key, label: t.label, count: counts[t.key] }))}
        />
        <FilterMenu
          heading="Service"
          options={services}
          value={service}
          onChange={setService}
        />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty={tab === "awaiting" ? "Nothing is waiting on you" : "No reservations here"}
        actions={(r) => <RowActions viewHref={`/vendor/reservations/${r.id}`} viewLabel={`View ${r.id}`} items={menuFor(r)} menuLabel={`Actions for ${r.id}`} />}
        noun="reservations"
      />
      {pager}

      <DecisionDialogs
        decision={decision}
        onClose={() => setDecision(null)}
        onConfirm={(r, note) =>
          resolve(r, "Confirmed", `${r.id} confirmed and ${r.miles} miles released.`, () => confirmReservation(r.claimId, note))
        }
        onReject={(r, input: RejectInput) =>
          resolve(r, "Rejected", `${r.id} rejected. The agent has been told why.`, () => rejectReservation(r.claimId, input))
        }
      />
      {toast}
    </PageBody>
  );
}
