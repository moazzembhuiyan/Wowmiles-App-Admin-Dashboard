import { Eye, Upload } from "lucide-react";
import { Card, CardHeader } from "@/components/ui";
import { eur, type Booking } from "@/features/admin/bookings/data/booking";

/** The agent's uploaded proof of payment, with a download action. */
export function EvidenceCard({ booking, onDownload }: { booking: Booking; onDownload: () => void }) {
  return (
    <Card>
      <CardHeader
        title="Evidence uploaded by the agent"
        action={
          <button
            type="button"
            onClick={onDownload}
            className="inline-flex items-center gap-2 text-[14px] font-medium leading-5 text-brand hover:underline"
          >
            <Upload size={16} />
            Download
          </button>
        }
      />
      <div className="flex min-h-[300px] flex-col items-center justify-center gap-3 bg-surface-alt px-5 py-10 text-center">
        <span className="flex size-14 items-center justify-center rounded-2xl bg-surface text-ink-tertiary shadow-card">
          <Eye size={20} />
        </span>
        <p className="text-[18px] font-medium leading-7 text-ink">{booking.file}</p>
        <p className="text-[14px] leading-5 text-ink-tertiary">PDF · 248 KB · shows amount paid</p>
      </div>
    </Card>
  );
}

/** Every field the agent entered when registering the booking. */
export function SubmittedDetailsCard({ booking: b }: { booking: Booking }) {
  const rows: [string, string][] = [
    ["Agency", `${b.agency} · ${b.agencyCity}`],
    ["Agent", b.agent],
    ["Property", b.property],
    ["Supplier reference", b.supplierRef],
    ["Travel dates", b.travel],
    ["Amount paid", `AED ${b.aed.toLocaleString("en")} · ${eur(b.value)}`],
    ["Registered", b.registered],
  ];

  return (
    <Card>
      <CardHeader title="What the agent submitted" />
      <dl>
        {rows.map(([label, value]) => (
          <div
            key={label}
            className="flex flex-col gap-1 border-t border-hairline px-5 py-3.5 sm:flex-row sm:items-center sm:gap-0"
          >
            <dt className="text-[14px] leading-5 text-ink-tertiary sm:w-[236px] sm:shrink-0">{label}</dt>
            <dd className="text-[16px] leading-6 text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </Card>
  );
}
