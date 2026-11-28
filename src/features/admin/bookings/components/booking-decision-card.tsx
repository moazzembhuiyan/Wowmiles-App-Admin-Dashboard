import { Check, CircleX, TriangleAlert } from "lucide-react";
import { Writable } from "@/features/auth/can";
import { Button, Card, Eyebrow, Pill, type PillTone } from "@/components/ui";
import { commissionFor, eur, milesFor, type Booking } from "@/features/admin/bookings/data/booking";
import { InfoNote } from "./booking-parts";

export type BookingOutcome = "open" | "confirmed" | "correction" | "rejected";

type DecisionCardProps = {
  booking: Booking;
  outcome: BookingOutcome;
  reminders: string;
  onConfirm: () => void;
  onRemind: () => void;
  onReject: () => void;
  onCorrect: () => void;
};

function OutcomeSummary({ tone, label, children }: { tone: PillTone; label: string; children: string }) {
  return (
    <div className="flex flex-col items-start gap-2">
      <Pill tone={tone}>{label}</Pill>
      <p className="text-[16px] font-medium leading-6 text-ink">{children}</p>
    </div>
  );
}

/** Decision panel: current outcome plus the actions available while the booking is open. */
export function DecisionCard({ booking: b, outcome, reminders, onConfirm, onRemind, onReject, onCorrect }: DecisionCardProps) {
  const open = outcome === "open";
  const miles = milesFor(b.value);
  const commission = commissionFor(b.value);

  return (
    <Card className="flex flex-col gap-3.5 p-5">
      <Eyebrow>Decision</Eyebrow>
      {open && (
        <p className="text-[16px] font-medium leading-6 tracking-[-0.016px] text-ink">
          {b.supplier} has not verified this in {b.waitingDays} days. Reminders sent {reminders}.
        </p>
      )}
      {outcome === "confirmed" && (
        <OutcomeSummary tone="success" label="Confirmed">
          {`${miles} miles credited to ${b.agent}. ${b.supplier} is billed ${eur(commission)}.`}
        </OutcomeSummary>
      )}
      {outcome === "correction" && (
        <OutcomeSummary tone="warning" label="Correction requested">
          {`Waiting for ${b.agent} to fix this and resubmit.`}
        </OutcomeSummary>
      )}
      {outcome === "rejected" && (
        <OutcomeSummary tone="error" label="Rejected">
          {`No miles were credited. ${b.agent} can appeal this decision.`}
        </OutcomeSummary>
      )}

      <Writable>
      <div className="flex flex-col gap-2.5">
        <Button variant="primary" disabled={!open} onClick={onConfirm} className="h-11">
          <Check size={16} />
          Confirm on supplier’s behalf
        </Button>
        <Button disabled={!open} onClick={onRemind} className="h-11">
          <TriangleAlert size={16} />
          Remind the supplier
        </Button>
        <Button disabled={!open} onClick={onReject} className="h-11 border-error text-error-ink hover:bg-error-subtle">
          <CircleX size={16} />
          Reject
        </Button>
        {open && (
          <button
            type="button"
            onClick={onCorrect}
            className="self-center text-[14px] font-medium leading-5 text-brand hover:underline"
          >
            Request correction instead
          </button>
        )}
      </div>
      </Writable>
      <InfoNote>
        {open
          ? `Confirming credits ${miles} miles to the agent immediately and bills ${b.supplier} ${eur(commission)}.`
          : "This reservation has been decided. See the audit log for the full history."}
      </InfoNote>
    </Card>
  );
}
