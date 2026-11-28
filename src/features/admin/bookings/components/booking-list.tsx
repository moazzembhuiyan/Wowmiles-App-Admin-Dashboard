"use client";

import { Writable } from "@/features/auth/can";
import { Check } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Button, FilterMenu, PageBody, PaginationBar, PillTabs, paginate, useToast } from "@/components/ui";
import {
  appeals,
  bookings,
  milesFor,
  type Booking,
  type BookingStatus,
} from "@/features/admin/bookings/data/booking";
import { WarningBanner } from "./booking-parts";
import { BookingTable, type RowAction } from "./booking-table";
import { DecisionDialogs, type DecisionDialogState } from "./decision-dialogs";
import { MobileSearch } from "./mobile-search";

const STATUSES: BookingStatus[] = ["Overdue", "Awaiting supplier", "Confirmed"];
const ALL_SUPPLIERS = "All suppliers";
const PAGE_SIZE = 6;
const SUPPLIER_OPTIONS = [ALL_SUPPLIERS, ...Array.from(new Set(bookings.map((b) => b.supplier))).sort()];

/** A booking leaves the queue once it is sent back for correction or rejected. */
type Override = BookingStatus | "removed";

export function BookingList() {
  const { search } = useGlobalSearch();
  const [tab, setTab] = useState<BookingStatus>("Overdue");
  const [overrides, setOverrides] = useState<Record<string, Override>>({});
  const [selected, setSelected] = useState<string[]>([]);
  const [page, setPage] = useState(1);
  const [supplier, setSupplier] = useState(ALL_SUPPLIERS);
  const [dialog, setDialog] = useState<DecisionDialogState | null>(null);
  const { toast, show } = useToast();

  const rows = useMemo(
    () =>
      bookings
        .filter((b) => overrides[b.id] !== "removed")
        .map((b) => ({ ...b, status: (overrides[b.id] as BookingStatus | undefined) ?? b.status })),
    [overrides],
  );

  const counts = STATUSES.map((status) => ({ status, count: rows.filter((b) => b.status === status).length }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (b) =>
        b.status === tab &&
        (supplier === ALL_SUPPLIERS || b.supplier === supplier) &&
        (!q || `${b.id} ${b.agency} ${b.supplier} ${b.service}`.toLowerCase().includes(q)),
    );
  }, [rows, tab, supplier, search]);

  const paged = paginate(filtered, page, PAGE_SIZE);
  const selectedIds = selected.filter((id) => filtered.some((b) => b.id === id));
  const allOnPageSelected = paged.items.length > 0 && paged.items.every((b) => selectedIds.includes(b.id));

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () =>
    setSelected((s) =>
      allOnPageSelected
        ? s.filter((id) => !paged.items.some((b) => b.id === id))
        : Array.from(new Set([...s, ...paged.items.map((b) => b.id)])),
    );

  const resolve = (ids: string[], override: Override, message: string) => {
    setOverrides((o) => ({ ...o, ...Object.fromEntries(ids.map((id) => [id, override])) }));
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    setDialog(null);
    show(message);
  };

  const onRowAction = (booking: Booking, action: RowAction) => {
    if (action === "approve") setDialog({ kind: "confirm", bookings: [booking] });
    if (action === "correct") setDialog({ kind: "correct", booking });
    if (action === "reject") setDialog({ kind: "reject", booking });
  };

  const confirm = (confirmed: Booking[]) => {
    const miles = confirmed.reduce((sum, b) => sum + milesFor(b.value), 0);
    const plural = confirmed.length === 1 ? "" : "s";
    resolve(
      confirmed.map((b) => b.id),
      "Confirmed",
      `Confirmed ${confirmed.length} reservation${plural} and credited ${miles} miles.`,
    );
  };

  return (
    <PageBody className="gap-5">
      <MobileSearch placeholder="Search bookings, agencies…" label="Search bookings" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Reservation status"
          value={tab}
          onChange={(key) => {
            setTab(key as BookingStatus);
            setPage(1);
          }}
          tabs={[
            ...counts.map(({ status, count }) => ({ key: status, label: status, count: count.toLocaleString("en") })),
            { key: "appeals", label: "Appeals", count: appeals.length, href: "/bookings/appeals" },
            { key: "reversals", label: "Reversals", href: "/bookings/reversals" },
          ]}
        />
        <div className="flex items-center gap-2.5">
          <FilterMenu
            heading="Supplier"
            options={SUPPLIER_OPTIONS}
            value={supplier}
            onChange={(value) => {
              setSupplier(value);
              setPage(1);
            }}
          />
          {tab !== "Confirmed" && (
            <Writable>
            <Button
              variant="primary"
              disabled={!selectedIds.length}
              onClick={() =>
                setDialog({ kind: "confirm", bookings: filtered.filter((b) => selectedIds.includes(b.id)) })
              }
            >
              <Check size={16} />
              Confirm {selectedIds.length} selected
            </Button>
            </Writable>
          )}
        </div>
      </div>

      {tab === "Overdue" && (
        <WarningBanner>
          {counts[0].count} reservations are past the 10-day deadline. The supplier has not responded, so agents
          are still waiting for their miles.
        </WarningBanner>
      )}

      <BookingTable
        rows={paged.items}
        selectedIds={selectedIds}
        onToggle={toggle}
        onToggleAll={toggleAll}
        onRowAction={onRowAction}
        footer={
          <PaginationBar
            summary={`Showing ${paged.items.length} of ${filtered.length} ${
              tab === "Confirmed" ? "confirmed" : "open"
            } reservations`}
            page={paged.page}
            pages={paged.pages}
            onChange={setPage}
          />
        }
      />

      <DecisionDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirm={confirm}
        onCorrect={(b) => resolve([b.id], "removed", `Correction request sent for ${b.id}.`)}
        onReject={(b) => resolve([b.id], "removed", `${b.id} rejected.`)}
      />
      {toast}
    </PageBody>
  );
}
