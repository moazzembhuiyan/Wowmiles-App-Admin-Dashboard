import clsx from "clsx";
import type { ReactNode } from "react";

export type StatTone = "warning" | "danger" | "success";

/** Metric tile: label, big value, one line of detail. */
export default function StatCard({
  label,
  value,
  detail,
  tone,
}: {
  label: ReactNode;
  value: ReactNode;
  detail?: ReactNode;
  tone?: StatTone;
}) {
  return (
    <div className="rounded-2xl border border-hairline bg-surface p-5 shadow-card">
      <p className="text-sm font-medium text-ink-tertiary">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-ink">{value}</p>
      {detail && (
        <p
          className={clsx(
            "mt-1 text-sm",
            tone === "warning" && "text-warning-ink",
            tone === "danger" && "text-error-ink",
            tone === "success" && "text-success-ink",
            !tone && "text-ink-tertiary",
          )}
        >
          {detail}
        </p>
      )}
    </div>
  );
}
