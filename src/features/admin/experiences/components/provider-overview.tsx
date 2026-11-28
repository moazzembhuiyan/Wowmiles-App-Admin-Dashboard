import { Clock } from "lucide-react";
import { StatCard } from "@/components/ui";

/** Banner and headline figures shown above the provider table. */
export function ProviderOverview() {
  return (
    <>
      <div className="flex items-center gap-3 rounded-2xl bg-warning-subtle px-4 py-3 text-[14px] leading-5 text-warning-ink">
        <Clock size={17} className="shrink-0" />
        <p>
          7 redemptions are waiting on a provider. Agents&rsquo; miles stay reserved until each is
          confirmed or released.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active providers" value="18" sub="across 9 countries" />
        <StatCard label="Listings live" value="126" sub="14 without photographs" />
        <StatCard label="Awaiting confirmation" value="7" sub="oldest 2 days" tone="warning" />
        <StatCard label="Settlements due" value="€12,840" sub="to 6 providers" />
      </div>
    </>
  );
}
