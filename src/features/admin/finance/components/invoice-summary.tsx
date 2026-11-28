import { Callout, StatCard } from "@/components/ui";

/** Commission and liability headline numbers above the invoice table. */
export function InvoiceSummary() {
  return (
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Commissions received" value="€412,900" sub="paid and reconciled" />
        <StatCard label="Outstanding mile value" value="€124,000" sub="1.24M miles unredeemed" />
        <StatCard label="Uncommitted" value={<span className="text-success-ink">€279,260</span>} sub="free of obligations" />
      </div>
      <Callout tone="warning" title="Liability never lapses">
        Miles do not expire, so €124,000 stays committed until redeemed. Do not treat unredeemed miles as available
        funds.
      </Callout>
    </div>
  );
}
