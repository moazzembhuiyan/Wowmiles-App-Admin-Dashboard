import { StatCard } from "@/components/ui";
import type { SettlementStat } from "@/features/provider/settlements/data/settlements";

export function SettlementStats({ stats }: { stats: SettlementStat[] }) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {stats.map((stat) => (
        <StatCard key={stat.label} label={stat.label} value={stat.value} sub={stat.sub} />
      ))}
    </div>
  );
}
