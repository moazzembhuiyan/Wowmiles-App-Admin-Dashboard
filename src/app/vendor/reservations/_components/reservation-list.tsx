"use client";

import { Check, Eye, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  Button,
  ConfirmModal,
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
import type { ActionResult } from "../../_shared/action";
import { useReservationActions } from "./actions";
import type { ReservationTab } from "./mappers";
import { eur, type RejectInput, type Reservation, type ReservationStatus } from "./types";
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
  const [selected, setSelected] = useState<string[]>([]);
  const [bulkOpen, setBulkOpen] = useState(false);
  const { toast, show } = useToast();
  const { confirmReservation, confirmReservations, rejectReservation } = useReservationActions();

  const rows = useMemo(() => reservations.map((r) => ({ ...r, status: statuses[r.id] ?? r.status })), [reservations, statuses]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        (service === ALL_SERVICES || r.service === service) &&
        (!q || `${r.id} ${r.agency} ${r.service} ${r.flight}`.toLowerCase().includes(q)),
    );
  }, [rows, service, search]);

  const selectable = filtered.filter((r) => r.status === "Awaiting you");
  const selectedRows = selectable.filter((r) => selected.includes(r.claimId));
  const allSelected = selectable.length > 0 && selectedRows.length === selectable.length;
  const toggle = (claimId: string) => setSelected((s) => (s.includes(claimId) ? s.filter((x) => x !== claimId) : [...s, claimId]));
  const toggleAll = () => setSelected(allSelected ? [] : selectable.map((r) => r.claimId));

  const confirmSelected = async () => {
    const rowsToConfirm = selectedRows;
    setBulkOpen(false);
    const result = await confirmReservations(rowsToConfirm.map((r) => r.claimId));
    if (!result.ok) return show(result.error);
    const done = new Set(result.data.filter((x) => x.ok).map((x) => x.id));
    const failed = result.data.filter((x) => !x.ok);
    setStatuses((s) => ({ ...s, ...Object.fromEntries(rowsToConfirm.filter((r) => done.has(r.claimId)).map((r) => [r.id, "Confirmed" as const])) }));
    setSelected((s) => s.filter((id) => !done.has(id)));
    const plural = done.size === 1 ? "" : "s";
    show(
      failed.length
        ? `Confirmed ${done.size} reservation${plural}. ${failed.length} could not be confirmed: ${failed[0].error?.replace(/^[A-Z_]+:s*/, "") ?? "try again."}`
        : `Confirmed ${done.size} reservation${plural}. The miles have been released.`,
    );
  };

  const resolve = async (r: Reservation, status: ReservationStatus, message: string, call: () => Promise<ActionResult>) => {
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
    ...(tab === "awaiting"
      ? [
          {
            header: "Select",
            width: "56px",
            cell: (r: Reservation) =>
              r.status === "Awaiting you" ? (
                <input
                  type="checkbox"
                  className="size-[18px] accent-brand"
                  checked={selected.includes(r.claimId)}
                  onChange={() => toggle(r.claimId)}
                  aria-label={`Select ${r.id}`}
                />
              ) : null,
          },
        ]
      : []),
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
        {tab === "awaiting" && (
          <div className="flex items-center gap-2.5">
            <Button onClick={toggleAll} disabled={!selectable.length}>
              {allSelected ? "Clear selection" : "Select all"}
            </Button>
            <Button variant="primary" disabled={!selectedRows.length} onClick={() => setBulkOpen(true)}>
              <Check size={16} />
              Confirm {selectedRows.length} selected
            </Button>
          </div>
        )}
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
      <ConfirmModal
        open={bulkOpen}
        title={`Confirm ${selectedRows.length} reservation${selectedRows.length === 1 ? "" : "s"}?`}
        body="Each reservation is confirmed on its own and the agents' miles are released. This cannot be undone."
        confirmLabel="Confirm selected"
        onConfirm={confirmSelected}
        onCancel={() => setBulkOpen(false)}
      />
      {toast}
    </PageBody>
  );
}
