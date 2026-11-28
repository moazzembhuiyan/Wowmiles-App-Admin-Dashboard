import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { Card, CardHeader } from "@/components/ui";
import { eur, milesFor, type Reservation } from "@/features/vendor/reservations/data/reservations";

function WaitingRow({ reservation: r }: { reservation: Reservation }) {
  return (
    <Link
      href={`/vendor/reservations/${r.id}`}
      className="flex items-center gap-4 border-b border-hairline px-5 py-3.5 transition-colors last:border-0 hover:bg-surface-alt"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p className="truncate text-[16px] font-medium leading-6 tracking-[-0.016px] text-ink">
          {r.agency} · {r.id}
        </p>
        <p className="truncate text-[14px] leading-5 text-ink-tertiary">
          {r.flight} · {r.registered} · {eur(r.value)}
        </p>
      </div>
      <span className="shrink-0 text-[14px] font-medium text-ink">{milesFor(r.value)} miles</span>
      <ChevronRight size={18} className="shrink-0 text-ink-tertiary" />
    </Link>
  );
}

export function WaitingList({ reservations }: { reservations: Reservation[] }) {
  return (
    <Card>
      <CardHeader
        title="Waiting on you"
        subtitle="Agents cannot earn until you confirm these"
        action={
          <Link href="/vendor/reservations" className="text-[14px] leading-5 text-brand hover:underline">
            View all
          </Link>
        }
      />
      {reservations.length ? (
        <div className="border-t border-hairline">
          {reservations.map((r) => (
            <WaitingRow key={r.id} reservation={r} />
          ))}
        </div>
      ) : (
        <div className="border-t border-hairline px-5 py-12 text-center">
          <p className="text-[14px] font-semibold text-ink-tertiary">You are all caught up</p>
          <p className="mt-1 text-[12px] text-ink-tertiary">New reservations from agents will show up here.</p>
        </div>
      )}
    </Card>
  );
}
