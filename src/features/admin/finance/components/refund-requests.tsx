import { Info } from "lucide-react";
import { Card, Eyebrow } from "@/components/ui";
import { refunds } from "@/features/admin/finance/data/finance";

const stateColor = { success: "text-success-ink", error: "text-error-ink", neutral: "text-ink-tertiary" } as const;

export function RefundRequests() {
  return (
    <Card>
      <div className="flex flex-col gap-4 p-5">
        <Eyebrow>Refund requests</Eyebrow>
        {refunds.map((r) => (
          <div key={r.vendor} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[16px] font-medium leading-6">{r.vendor}</p>
              <p className={`text-[14px] leading-5 ${stateColor[r.tone]}`}>{r.state}</p>
            </div>
            <p className="text-[20px] font-semibold leading-7">{r.amount}</p>
          </div>
        ))}
        <div className="flex gap-2.5 rounded-xl bg-surface-alt p-3 text-ink-tertiary">
          <Info size={16} className="mt-0.5 shrink-0" />
          <p className="text-[14px] leading-5">Only genuinely uncommitted funds are refundable.</p>
        </div>
      </div>
    </Card>
  );
}
