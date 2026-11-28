import { StatCard } from "@/components/ui";
import type { ProviderRequest } from "../data/requests";

/** Headline numbers above the request list, derived from the current requests. */
export function RequestStats({ rows, nextDue }: { rows: ProviderRequest[]; nextDue: number | null }) {
  const awaiting = rows.filter((r) => r.status === "Awaiting you");
  const upcoming = rows.filter((r) => r.status === "Upcoming");
  const issued = rows.filter((r) => r.status === "Issued");
  const oldest = Math.max(0, ...awaiting.map((r) => r.ageDays));

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
      <StatCard
        label="Awaiting you"
        tone="warning"
        value={awaiting.length}
        sub={awaiting.length ? `Oldest is ${oldest} days old` : "Nothing waiting"}
      />
      <StatCard label="Upcoming" value={upcoming.length} sub="Guests arriving this week" />
      <StatCard label="Vouchers issued" value={issued.length} sub="Last 12 months" />
      <StatCard label="Next settlement" value={nextDue === null ? "None yet" : `€${nextDue.toLocaleString("en", { minimumFractionDigits: 2 })}`} sub="Estimated, current month" />
    </div>
  );
}
