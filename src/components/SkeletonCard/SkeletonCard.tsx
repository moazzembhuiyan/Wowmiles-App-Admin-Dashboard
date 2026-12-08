import { Skeleton } from "antd";

export default function SkeletonCard({ rows = 2 }: { rows?: number }) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5">
      <Skeleton active title={{ width: "40%" }} paragraph={{ rows }} />
    </div>
  );
}

export function SkeletonGrid({ count = 4, rows = 2 }: { count?: number; rows?: number }) {
  return (
    <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <SkeletonCard key={i} rows={rows} />
      ))}
    </div>
  );
}
