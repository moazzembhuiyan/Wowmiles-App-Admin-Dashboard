import type { FulfilmentStatus, Redemption } from "@/features/admin/rewards/data/rewards";

type Step = { label: string; done: boolean; time: string };

/** The claim timestamp advanced by one minute (the voucher is issued right after the claim). */
function minuteAfter(r: Redemption) {
  const [h, m] = r.claimedTime.split(":").map(Number);
  return `${r.claimed}, ${String(h).padStart(2, "0")}:${String(Math.min(59, m + 1)).padStart(2, "0")}`;
}

function buildSteps(r: Redemption, status: FulfilmentStatus): Step[] {
  const when = `${r.claimed}, ${r.claimedTime}`;
  const notified = status === "With provider" || status === "Shipped" || status === "Delivered";
  const delivered = status === "Delivered";

  return [
    { label: "Claimed by the agent", done: true, time: when },
    { label: `${r.miles.toLocaleString("en")} miles debited`, done: true, time: when },
    { label: "Voucher issued", done: true, time: minuteAfter(r) },
    ...(status === "Refunded"
      ? [{ label: "Miles refunded to the agent", done: true, time: "Ledger entry added" }]
      : [
          { label: "Supplier notified", done: notified, time: notified ? "Sent" : "Waiting" },
          { label: "Marked delivered", done: delivered, time: delivered ? "Done" : "Waiting" },
        ]),
  ];
}

/** Timeline of the fulfilment steps for a redemption. */
export function FulfilmentSteps({ redemption, status }: { redemption: Redemption; status: FulfilmentStatus }) {
  return (
    <ol className="-mb-2">
      {buildSteps(redemption, status).map((s) => (
        <li key={s.label} className="flex items-center gap-3 border-t border-hairline py-3.5 first:border-t-0">
          <span
            aria-hidden
            className={`size-[18px] shrink-0 rounded-full border ${
              s.done ? "border-success bg-success" : "border-hairline bg-surface"
            }`}
          />
          <span className={`flex-1 text-[16px] leading-6 ${s.done ? "text-ink" : "text-ink-tertiary"}`}>{s.label}</span>
          <span className="text-[14px] leading-5 text-ink-tertiary">{s.time}</span>
        </li>
      ))}
    </ol>
  );
}
