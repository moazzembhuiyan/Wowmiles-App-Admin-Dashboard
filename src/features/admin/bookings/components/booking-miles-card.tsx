import { Card, Eyebrow } from "@/components/ui";
import { eur, type Booking } from "@/features/admin/bookings/types";
import { InfoNote } from "./booking-parts";

/** How the miles for a booking were calculated from the amount paid. */
export function MilesCard({ booking: b }: { booking: Booking }) {
  const commission = b.commission;
  const fundsMiles = Math.round(b.miles / b.milesPerEur);
  const lines = [
    ["Amount paid", eur(b.value)],
    ["Supplier commission rate", `${Number(b.ratePct.toFixed(2))}%`],
    ["Commission", eur(commission)],
    ["Conversion", `${b.milesPerEur} miles per €1 of commission`],
  ];

  return (
    <Card className="flex flex-col gap-3.5 p-5">
      <Eyebrow>Miles calculated</Eyebrow>
      <p className="flex items-baseline gap-2 border-b border-hairline pb-3.5">
        <span className="text-[44px] font-extrabold leading-[52px] tracking-[-1.5px] text-warning-ink">
          {b.miles}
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
        {eur(commission)} commission — €{fundsMiles} of it funds the miles — is billed to {b.supplier}.
      </InfoNote>
    </Card>
  );
}
