import { Card, Eyebrow } from "@/components/ui";
import { PriceNote } from "./price-note";

const stats = [
  ["Miles redeemed", "184,200"],
  ["Value released", "€18,420"],
  ["Most redeemed", "Lounge pass"],
];

/** Pricing note and this month's redemption figures beside the catalogue. */
export function RewardSidebar() {
  return (
    <div className="flex flex-col gap-4">
      <PriceNote />
      <Card className="p-5">
        <Eyebrow>Redemption this month</Eyebrow>
        <dl className="mt-4 flex flex-col gap-3 text-[15px] leading-5">
          {stats.map(([label, value]) => (
            <div key={label} className="flex justify-between gap-3">
              <dt className="text-ink-tertiary">{label}</dt>
              <dd className="font-medium text-ink">{value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-3">
            <dt className="text-ink-tertiary">Awaiting provider</dt>
            <dd className="font-medium text-warning-ink">7 orders</dd>
          </div>
        </dl>
      </Card>
    </div>
  );
}
