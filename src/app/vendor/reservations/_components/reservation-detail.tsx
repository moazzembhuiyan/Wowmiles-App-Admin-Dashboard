"use client";

import { Check, X } from "lucide-react";
import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, PageBody, StatCard, useToast } from "@/components/ui";
import { BackLink } from "@/components/ui/back-link";
import type { ActionResult } from "../../_shared/action";
import { useReservationActions } from "./actions";
import { eur, eurCents, isOpen, type Reservation, type ReservationStatus } from "./types";
import { AgencyCard, PaymentCard, RegisteredCard } from "./detail-cards";
import { DecisionDialogs, type DecisionState } from "./decision-dialogs";
import { ReservationStatusPill } from "./reservation-status";

const SUBTITLE: Record<ReservationStatus, string> = {
  "Awaiting you": "awaiting your verification",
  "With Beverly": "with Beverly for confirmation",
  Confirmed: "confirmed",
  Rejected: "rejected",
  Cancelled: "cancelled",
};

export function ReservationDetail({ reservation }: { reservation: Reservation }) {
  const [status, setStatus] = useState(reservation.status);
  const [decision, setDecision] = useState<DecisionState | null>(null);
  const { toast, show } = useToast();
  const { confirmReservation, rejectReservation } = useReservationActions();
  const r = { ...reservation, status };
  const miles = r.miles;
  const commission = eurCents(r.commission);

  const resolve = async (next: ReservationStatus, message: string, call: () => Promise<ActionResult>) => {
    const result = await call();
    if (!result.ok) return show(result.error);
    setStatus(next);
    setDecision(null);
    show(message);
  };

  return (
    <>
      <PageMeta title={r.id} subtitle={`${r.agency} · registered ${r.registered} · ${SUBTITLE[status]}`} />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <BackLink href="/vendor/reservations">All reservations</BackLink>
          <ReservationStatusPill status={status} />
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Booking value" value={eur(r.value)} sub="As registered by the agent" />
          <StatCard label="Your commission" value={commission} sub={`At ${r.ratePct}%`} />
          <StatCard label="Miles to release" value={miles} sub={`To ${r.agent} at ${r.agency}`} />
          <StatCard label="Verify by" value={r.verifyBy || "-"} sub={r.daysLeft == null ? "Already decided" : r.daysLeft < 0 ? "Overdue" : `${r.daysLeft} days left`} tone={isOpen(status) ? "warning" : "default"} />
        </div>

        <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-5">
            <RegisteredCard reservation={r} />
            <PaymentCard reservation={r} />
          </div>
          <div className="flex flex-col gap-5">
            <AgencyCard reservation={r} />
            <Callout tone="info" title="What confirming does">
              {miles} miles go to {r.agent} straight away, and {commission} is added to your November statement.
            </Callout>
            <Callout tone="warning" title="If you do nothing">
              After 10 days this goes to Beverly, who will confirm the miles on your behalf.
            </Callout>
            {status === "Awaiting you" && (
              <div className="flex gap-3 [&>*]:flex-1">
                <Button size="lg" variant="danger" onClick={() => setDecision({ kind: "reject", reservation: r })}>
                  <X size={16} />
                  Reject
                </Button>
                <Button size="lg" variant="primary" onClick={() => setDecision({ kind: "confirm", reservation: r })}>
                  <Check size={16} />
                  Confirm reservation
                </Button>
              </div>
            )}
          </div>
        </div>
      </PageBody>

      <DecisionDialogs
        decision={decision}
        onClose={() => setDecision(null)}
        onConfirm={(_, note) => resolve("Confirmed", `${r.id} confirmed and ${miles} miles released.`, () => confirmReservation(r.claimId, note))}
        onReject={(_, input) => resolve("Rejected", `${r.id} rejected. The agent has been told why.`, () => rejectReservation(r.claimId, input))}
      />
      {toast}
    </>
  );
}
