import { CheckCircle2, TriangleAlert } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { cn } from "@/lib/cn";
import { reviewDocs } from "@/features/admin/vendors/data/vendors";

/** Checklist of the documents a supplier submitted, flagging any that are invalid. */
export function ReviewDocuments() {
  return (
    <Card>
      <CardHeader title="Documents" subtitle="All three must be valid before this vendor can go live" />
      <ul className="pb-1.5">
        {reviewDocs.map((d) => (
          <li key={d.name} className="flex items-center gap-3 border-t border-hairline px-5 py-3 first:border-t-0">
            <span
              className={cn(
                "flex size-9 shrink-0 items-center justify-center rounded-[10px]",
                d.ok ? "bg-success-subtle text-success-ink" : "bg-warning-subtle text-warning",
              )}
            >
              {d.ok ? <CheckCircle2 size={18} /> : <TriangleAlert size={18} />}
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[16px] font-medium leading-6 text-ink">{d.name}</p>
              <p className="text-[14px] leading-5 text-ink-tertiary">{d.note}</p>
            </div>
            <button type="button" className="text-[14px] font-medium text-info hover:underline">
              View
            </button>
          </li>
        ))}
      </ul>
    </Card>
  );
}
