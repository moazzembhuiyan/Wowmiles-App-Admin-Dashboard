import { Card, CardHeader, DetailRow } from "@/components/ui";
import { eur, type Reservation } from "../types";

export function RegisteredCard({ reservation: r }: { reservation: Reservation }) {
  return (
    <Card>
      <CardHeader title="What the agent registered" subtitle="Booked on emirates.com, not through WowMiles" />
      <div className="border-t border-hairline">
        <DetailRow inset label="Your booking reference" sub="Check this against your own system" value={r.ref} />
        <DetailRow inset label="Booking" sub={`Travel ${r.travel}`} value={r.flight} />
        <DetailRow inset label="Booking value" sub="Excluding taxes and fees" value={eur(r.value)} />
        <DetailRow inset label="Registered by" sub={r.agency} value={r.agent} />
      </div>
    </Card>
  );
}

export function PaymentCard({ reservation: r }: { reservation: Reservation }) {
  return (
    <Card>
      <CardHeader title="Proof of payment" subtitle="Miles are only released on a paid booking" />
      <div className="border-t border-hairline">
        {r.proof ? (
          <DetailRow
            inset
            label="Amount paid"
            sub={`Paid ${r.proof.paidOn}${r.proof.cardLast4 ? `, card ending ${r.proof.cardLast4}` : ""}`}
            value={eur(r.proof.amount)}
          />
        ) : (
          <DetailRow inset label="Amount paid" sub="The agent did not enter payment details" value={eur(r.value)} />
        )}
      </div>
    </Card>
  );
}

export function AgencyCard({ reservation: r }: { reservation: Reservation }) {
  return (
    <Card>
      <CardHeader title="Agency" />
      <div className="border-t border-hairline">
        <DetailRow inset label="Tier" sub="Set by Beverly" value={r.tier} />
        <DetailRow inset label="Reservations with you" sub="Last 12 months" value={r.agencyReservations} />
        <DetailRow inset label="Rejected before" sub={`Of ${r.agencyReservations}`} value={r.rejectedBefore} />
      </div>
    </Card>
  );
}
