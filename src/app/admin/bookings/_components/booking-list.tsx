"use client";

import { Writable } from "@/hooks/can";
import { Check } from "lucide-react";
import { useState } from "react";
import { useUrlParams } from "@/lib/use-url-params";
import { Button, FilterMenu, PageBody, PillTabs, useToast } from "@/components/ui";
import { useBookingActions } from "./actions";
import { BOOKING_TABS, type Booking, type BookingStatus, type BookingTab } from "./types";
import { WarningBanner } from "./booking-parts";
import { BookingTable, type RowAction } from "./booking-table";
import { DecisionDialogs, type DecisionDialogState } from "./decision-dialogs";
import { MobileSearch } from "./mobile-search";

const STATUSES: BookingStatus[] = ["Overdue", "Awaiting supplier", "Confirmed"];
const ALL_SUPPLIERS = "All suppliers";
const TAB_OF = Object.fromEntries(Object.entries(BOOKING_TABS).map(([k, v]) => [v, k])) as Record<BookingStatus, BookingTab>;

type Props = {
  tab: BookingTab;
  bookings: Booking[];
  counts: Record<BookingStatus, number>;
  appeals: number;
  reversals: number;
  suppliers: { id: string; name: string }[];
  supplier?: string;
};

export function BookingList({ tab: tabKey, bookings, counts: totals, appeals, reversals, suppliers, supplier: supplierId }: Props) {
  const { approveBookings, rejectBooking, requestCorrection } = useBookingActions();
  const { hrefWith, set } = useUrlParams();
  // Names can collide, so the URL carries the partner id and the menu labels repeats with a short id.
  const labelled = suppliers.map((s) => ({
    ...s,
    label: suppliers.filter((x) => x.name === s.name).length > 1 ? `${s.name} (#${s.id.slice(-4)})` : s.name,
  }));
  const SUPPLIER_OPTIONS = [ALL_SUPPLIERS, ...labelled.map((s) => s.label)];
  const supplier = labelled.find((s) => s.id === supplierId)?.label ?? ALL_SUPPLIERS;
  const tab: BookingStatus = BOOKING_TABS[tabKey];
  const [selected, setSelected] = useState<string[]>([]);
  const [dialog, setDialog] = useState<DecisionDialogState | null>(null);
  const { toast, show } = useToast();

  const rows = bookings;
  const counts = STATUSES.map((status) => ({ status, count: totals[status] }));

  const filtered = rows;

  const selectedIds = selected.filter((id) => filtered.some((b) => b.id === id));
  const allOnPageSelected = filtered.length > 0 && filtered.every((b) => selectedIds.includes(b.id));

  const toggle = (id: string) =>
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const toggleAll = () =>
    setSelected((s) =>
      allOnPageSelected
        ? s.filter((id) => !filtered.some((b) => b.id === id))
        : Array.from(new Set([...s, ...filtered.map((b) => b.id)])),
    );

  const finish = (ids: string[], message: string) => {
    setSelected((s) => s.filter((id) => !ids.includes(id)));
    setDialog(null);
    show(message);
  };

  const onRowAction = (booking: Booking, action: RowAction) => {
    if (action === "approve") setDialog({ kind: "confirm", bookings: [booking] });
    if (action === "correct") setDialog({ kind: "correct", booking });
    if (action === "reject") setDialog({ kind: "reject", booking });
  };

  const confirm = async (confirmed: Booking[], reason: string, key: string) => {
    const res = await approveBookings(confirmed.map((b) => b.id), reason, key);
    if (!res.ok) return show(res.error);
    const plural = res.data.approved === 1 ? "" : "s";
    finish(confirmed.map((b) => b.id), `Confirmed ${res.data.approved} reservation${plural} and credited ${res.data.miles} miles.`);
  };

  const correct = async (b: Booking, code: string, details: string, amount?: number) => {
    const res = await requestCorrection(b.id, code, details, amount);
    if (!res.ok) return show(res.error);
    finish([b.id], `Correction request sent for ${b.ref}.`);
  };

  const reject = async (b: Booking, reason: string) => {
    const res = await rejectBooking(b.id, reason);
    if (!res.ok) return show(res.error);
    finish([b.id], `${b.ref} rejected.`);
  };

  return (
    <PageBody className="gap-5">
      <MobileSearch placeholder="Search bookings, agencies…" label="Search bookings" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Reservation status"
          value={tab}
          tabs={[
            ...counts.map(({ status, count }) => ({
              key: status,
              label: status,
              count: count.toLocaleString("en"),
              href: hrefWith({ tab: TAB_OF[status] }),
            })),
            { key: "appeals", label: "Appeals", count: appeals, href: "/admin/bookings/appeals" },
            { key: "reversals", label: "Reversals", count: reversals, href: "/admin/bookings/reversals" },
          ]}
        />
        <div className="flex items-center gap-2.5">
          <FilterMenu
            heading="Supplier"
            options={SUPPLIER_OPTIONS}
            value={supplier}
            onChange={(name) => set({ supplier: labelled.find((s) => s.label === name)?.id })}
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
        rows={filtered}
        selectedIds={selectedIds}
        onToggle={toggle}
        onToggleAll={toggleAll}
        onRowAction={onRowAction}
      />

      <DecisionDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirm={confirm}
        onCorrect={correct}
        onReject={reject}
      />
      {toast}
    </PageBody>
  );
}
