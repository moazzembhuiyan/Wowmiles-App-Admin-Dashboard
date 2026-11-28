import { Card, Eyebrow } from "@/components/ui";
import { commissionFor, eur, milesFor, type Booking } from "@/features/admin/bookings/data/booking";
import { InfoNote } from "./booking-parts";

/** How the miles for a booking were calculated from the amount paid. */
export function MilesCard({ booking: b }: { booking: Booking }) {
  const commission = commissionFor(b.value);
  const fundsMiles = Math.round(milesFor(b.value) / 10);
  const lines = [
    ["Amount paid", eur(b.value)],
    ["Supplier commission rate", "0.5%"],
    ["Commission", eur(commission)],
    ["Conversion", "7.5 miles per €1"],
  ];

  return (
    <Card className="flex flex-col gap-3.5 p-5">
      <Eyebrow>Miles calculated</Eyebrow>
      <p className="flex items-baseline gap-2 border-b border-hairline pb-3.5">
        <span className="text-[44px] font-extrabold leading-[52px] tracking-[-1.5px] text-warning-ink">
          {milesFor(b.value)}
        </span>
        <span className="text-[16px] leading-6 text-ink-tertiary">miles</span>
      </p>
      {lines.map(([label, value]) => (
        <div key={label} className="flex items-center justify-between gap-3 text-[14px] leading-5">
          <span className="text-ink-tertiary">{label}</span>
          <span className="font-medium text-ink">{value}</span>
        </div>
      ))}
      <InfoNote>
        {eur(commission)} commission — €{fundsMiles} of it funds the miles — is added to {b.supplier}’s December
        invoice.
      </InfoNote>
    </Card>
  );
}
