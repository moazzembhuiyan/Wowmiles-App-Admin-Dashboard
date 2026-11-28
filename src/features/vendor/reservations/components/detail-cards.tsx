import { FileText } from "lucide-react";
import { Card, CardHeader, DetailRow } from "@/components/ui";
import { eur, routeFor, vendorRef, type Reservation } from "../data/reservations";

export function RegisteredCard({ reservation: r }: { reservation: Reservation }) {
  const { route, travel } = routeFor(r);
  return (
    <Card>
      <CardHeader title="What the agent registered" subtitle="Booked on emirates.com, not through WowMiles" />
      <div className="border-t border-hairline">
        <DetailRow inset label="Your booking reference" sub="Check this against your own system" value={vendorRef(r)} />
        <DetailRow inset label="Route and date" sub={`${r.flight} · travel ${travel}`} value={route} />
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
        <DetailRow
          inset
          label="Attached"
          sub={`Uploaded ${r.registered} 2026`}
          value={
            <span className="inline-flex items-center gap-1.5 text-brand">
              <FileText size={15} />
              {vendorRef(r).toLowerCase()}-receipt.pdf
            </span>
          }
        />
        <DetailRow
          inset
          label="Amount paid"
          sub={`Matches the booking value · paid ${r.registered} 2026, card ending 4417`}
          value={eur(r.value)}
        />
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
        <DetailRow inset label="Rejected before" sub={`Of ${r.agencyReservations}`} value={0} />
      </div>
    </Card>
  );
}
