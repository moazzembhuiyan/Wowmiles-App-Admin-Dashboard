import { Callout, StatCard } from "@/components/ui";

type Props = { outstandingMiles: number; outstandingEurMinor: number };

const eur = (minor: number) => `€${Math.round(minor / 100).toLocaleString("en-GB")}`;

/** Miles liability above the invoice table, from the live programme figures. */
export function InvoiceSummary({ outstandingMiles, outstandingEurMinor }: Props) {
  const value = eur(outstandingEurMinor);
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Outstanding mile value" value={value} sub={`${outstandingMiles.toLocaleString("en-GB")} miles unredeemed`} />
      </div>
      <Callout tone="warning" title="Liability never lapses">
        Miles do not expire, so {value} stays committed until redeemed. Do not treat unredeemed miles as available
        funds.
      </Callout>
    </div>
  );
}
