"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, useToast } from "@/components/ui";
import { useBookingActions } from "./actions";
import type { Booking } from "./types";
import { BackLink } from "./booking-parts";
import { DecisionCard, type BookingOutcome } from "./booking-decision-card";
import { EvidenceCard, SubmittedDetailsCard } from "./booking-evidence";
import { MilesCard } from "./booking-miles-card";
import { DecisionDialogs, type DecisionDialogState } from "./decision-dialogs";

export function BookingDetail({ booking: b }: { booking: Booking }) {
  const { remindSupplier, approveBookings, rejectBooking, requestCorrection } = useBookingActions();
  const outcome: BookingOutcome =
    b.claimStatus === "approved"
      ? "confirmed"
      : b.claimStatus === "needs_information"
        ? "correction"
        : b.claimStatus === "rejected"
          ? "rejected"
          : "open";
  const [dialog, setDialog] = useState<DecisionDialogState | null>(null);
  const { toast, show } = useToast();

  const subtitle =
    outcome === "open"
      ? `${b.property} · ${b.agency} · supplier has not verified`
      : `${b.property} · ${b.agency}`;

  const done = (message: string) => {
    setDialog(null);
    show(message);
  };

  return (
    <>
      <PageMeta title={b.ref} subtitle={subtitle} />
      <PageBody className="gap-5">
        <BackLink href="/admin/bookings">All reservations</BackLink>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <EvidenceCard booking={b} onDownload={() => (b.fileUrl ? window.open(b.fileUrl, "_blank", "noopener") : show("No file was uploaded."))} />
            <SubmittedDetailsCard booking={b} />
          </div>
          <div className="flex flex-col gap-5">
            <MilesCard booking={b} />
            <DecisionCard
              booking={b}
              outcome={outcome}
              reminders={b.reminders}
              onConfirm={() => setDialog({ kind: "confirm", bookings: [b] })}
              onCorrect={() => setDialog({ kind: "correct", booking: b })}
              onReject={() => setDialog({ kind: "reject", booking: b })}
              onRemind={async () => {
                const res = await remindSupplier(b.id);
                show(res.ok ? `Reminder sent to ${b.supplier}.` : res.error);
              }}
            />
          </div>
        </div>
      </PageBody>

      <DecisionDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirm={async (_, reason, key) => {
          const res = await approveBookings([b.id], reason, key);
          if (!res.ok) return show(res.error);
          done(`${b.ref} confirmed and ${res.data.miles} miles credited.`);
        }}
        onCorrect={async (_, code, details, amount) => {
          const res = await requestCorrection(b.id, code, details, amount);
          if (!res.ok) return show(res.error);
          done(`Correction request sent to ${b.agent}.`);
        }}
        onReject={async (_, reason) => {
          const res = await rejectBooking(b.id, reason);
          if (!res.ok) return show(res.error);
          done(`${b.ref} rejected.`);
        }}
      />
      {toast}
    </>
  );
}
