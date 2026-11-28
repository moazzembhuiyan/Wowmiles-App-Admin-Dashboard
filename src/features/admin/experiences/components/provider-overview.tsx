import { Clock } from "lucide-react";
import { StatCard } from "@/components/ui";
import type { Provider } from "@/features/admin/experiences/types";

/** Banner and headline figures shown above the provider table. */
export function ProviderOverview({ providers }: { providers: Provider[] }) {
  const awaiting = providers.reduce((s, p) => s + p.awaiting, 0);
  const due = providers.reduce((s, p) => s + p.dueMinor, 0);
  const withDue = providers.filter((p) => p.dueMinor > 0).length;
  const countries = new Set(providers.map((p) => p.region)).size;
  return (
    <>
      {awaiting > 0 && (
        <div className="flex items-center gap-3 rounded-2xl bg-warning-subtle px-4 py-3 text-[14px] leading-5 text-warning-ink">
          <Clock size={17} className="shrink-0" />
          <p>
            {awaiting} redemption{awaiting === 1 ? " is" : "s are"} waiting on a provider. Agents&rsquo; miles stay reserved
            until each is confirmed or released.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Active providers" value={String(providers.filter((p) => p.status === "Active").length)} sub={`across ${countries} countries`} />
        <StatCard label="Listings live" value={String(providers.reduce((s, p) => s + p.liveListings, 0))} sub={`${providers.reduce((s, p) => s + p.listings, 0)} listings in total`} />
        <StatCard label="Awaiting confirmation" value={String(awaiting)} sub="redemptions with a provider" tone="warning" />
        <StatCard label="Settlements due" value={`€${(due / 100).toLocaleString("en-US", { maximumFractionDigits: 0 })}`} sub={`to ${withDue} provider${withDue === 1 ? "" : "s"}`} />
      </div>
    </>
  );
}
