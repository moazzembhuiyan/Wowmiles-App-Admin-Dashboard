"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Users, XCircle } from "lucide-react";
import { Callout, ConfirmModal, DataTable, Pill, PrimaryCell, RowActions, StatCard, useToast, type PillTone } from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { cancelEvent as cancelEventAction } from "@/features/admin/events/actions";
import type { EventKpi, EventRow, EventStatus } from "@/features/admin/events/types";
import { euro } from "@/features/admin/events/data/format";

const PAGE_SIZE = 5;

const statusTone: Record<EventStatus, PillTone> = {
  Live: "success",
  Scheduled: "neutral",
  "Over limit": "error",
  Closed: "neutral",
  Cancelled: "warning",
};

export function EventsList({ rows, kpis: eventKpis }: { rows: EventRow[]; kpis: EventKpi[] }) {
  const { search } = useGlobalSearch();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [page, setPage] = useState(1);
  const [cancelling, setCancelling] = useState<EventRow | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) => [r.name, r.venue, r.sponsor, r.status].some((v) => v.toLowerCase().includes(q)));
  }, [rows, search]);

  const cancelEvent = (target: EventRow) => {
    setCancelling(null);
    startTransition(async () => {
      const res = await cancelEventAction(target.id);
      show(res.ok ? "Event cancelled" : res.error);
      if (res.ok) router.refresh();
    });
  };

  return (
    <>
      <Callout tone="brand" title="Event miles">
        Each award is charged to the sponsoring organisation and must sit inside the approved event budget.
      </Callout>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {eventKpis.map((k) => (
          <StatCard
            key={k.label}
            label={k.label}
            value={k.tone === "error" ? <span className="text-error-ink">{k.value}</span> : k.value}
            sub={k.sub}
          />
        ))}
      </div>

      <DataTable
        rows={filtered}
        rowKey={(r) => r.id}
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        noun="events"
        empty="No events match your search"
        columns={[
          { header: "Event", width: "28%", cell: (r) => <PrimaryCell title={r.name} sub={r.venue} /> },
          { header: "Sponsor", cell: (r) => <span className="text-ink-tertiary">{r.sponsor}</span> },
          { header: "Dates", cell: (r) => <span className="text-ink-tertiary">{r.dates}</span> },
          { header: "Budget", cell: (r) => <span className="text-[16px] font-medium">{euro(r.budget)}</span> },
          {
            header: "Awarded",
            cell: (r) => (
              <span className={`text-[16px] font-medium ${r.status === "Live" && r.awarded > 0 ? "text-warning-ink" : ""}`}>
                {euro(r.awarded)}
              </span>
            ),
          },
          { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
        ]}
        actions={(r) => (
          <RowActions
            viewHref={`/events/${r.id}`}
            menuLabel={`Actions for ${r.name}`}
            items={[
              { label: "View attendance", icon: Users, href: `/events/${r.id}` },
              { label: "Edit event", icon: Pencil, href: `/events/${r.id}/edit` },
              ...(r.status !== "Cancelled" && r.status !== "Closed"
                ? [{ label: "Cancel event", icon: XCircle, danger: true, onClick: () => setCancelling(r) }]
                : []),
            ]}
          />
        )}
      />

      {cancelling && (
        <ConfirmModal
          title="Cancel this event?"
          body={`${cancelling.name} will be removed from the agent calendar. Miles already awarded stay in the ledger.`}
          confirmLabel="Cancel event"
          cancelLabel="Keep event"
          danger
          onConfirm={() => cancelEvent(cancelling)}
          onCancel={() => setCancelling(null)}
        />
      )}
      {toast}
    </>
  );
}
