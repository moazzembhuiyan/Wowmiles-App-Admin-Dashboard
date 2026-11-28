"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, useToast } from "@/components/ui";
import { milesFor, type Booking } from "@/features/admin/bookings/data/booking";
import { BackLink } from "./booking-parts";
import { DecisionCard, type BookingOutcome } from "./booking-decision-card";
import { EvidenceCard, SubmittedDetailsCard } from "./booking-evidence";
import { MilesCard } from "./booking-miles-card";
import { DecisionDialogs, type DecisionDialogState } from "./decision-dialogs";

export function BookingDetail({ booking: b }: { booking: Booking }) {
  const [outcome, setOutcome] = useState<BookingOutcome>(b.status === "Confirmed" ? "confirmed" : "open");
  const [dialog, setDialog] = useState<DecisionDialogState | null>(null);
  const [reminders, setReminders] = useState(b.reminders);
  const { toast, show } = useToast();

  const subtitle =
    outcome === "open"
      ? `${b.property} · ${b.agency} · supplier has not verified`
      : `${b.property} · ${b.agency}`;

  const decide = (next: BookingOutcome, message: string) => {
    setOutcome(next);
    setDialog(null);
    show(message);
  };

  return (
    <>
      <PageMeta title={b.id} subtitle={subtitle} />
      <PageBody className="gap-5">
        <BackLink href="/bookings">All reservations</BackLink>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <EvidenceCard booking={b} onDownload={() => show(`Downloading ${b.file}…`)} />
            <SubmittedDetailsCard booking={b} />
          </div>
          <div className="flex flex-col gap-5">
            <MilesCard booking={b} />
            <DecisionCard
              booking={b}
              outcome={outcome}
              reminders={reminders}
              onConfirm={() => setDialog({ kind: "confirm", bookings: [b] })}
              onCorrect={() => setDialog({ kind: "correct", booking: b })}
              onReject={() => setDialog({ kind: "reject", booking: b })}
              onRemind={() => {
                setReminders((r) => `${r} and today`);
                show(`Reminder sent to ${b.supplier}.`);
              }}
            />
          </div>
        </div>
      </PageBody>

      <DecisionDialogs
        dialog={dialog}
        onClose={() => setDialog(null)}
        onConfirm={() => decide("confirmed", `${b.id} confirmed and ${milesFor(b.value)} miles credited.`)}
        onCorrect={() => decide("correction", `Correction request sent to ${b.agent}.`)}
        onReject={() => decide("rejected", `${b.id} rejected.`)}
      />
      {toast}
    </>
  );
}
