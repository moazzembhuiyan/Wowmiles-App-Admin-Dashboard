"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Eye, SlidersHorizontal, UserPlus } from "lucide-react";
import {
  DataTable,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import { useGlobalSearch } from "@/components/layout/search-context";
import { cn } from "@/lib/cn";
import { resolveTicket } from "@/features/admin/support/actions";
import { updateTicket } from "@/features/admin/support/actions";
import { STATUSES, type AgeTone, type Owner, type Ticket, type TicketCounts, type TicketStatus } from "@/features/admin/support/types";
import { AssignTicketDialog } from "./assign-ticket-dialog";

const PAGE_SIZE = 6;

const AGE_TONE: Record<AgeTone, PillTone> = { amber: "warning", red: "error", green: "success" };

export function TicketList({ tickets, counts: ticketCounts, owners }: { tickets: Ticket[]; counts: TicketCounts; owners: Owner[] }) {
  const [, startTransition] = useTransition();
  const [error, setError] = useState("");
  const router = useRouter();
  const { search } = useGlobalSearch();
  const [status, setStatus] = useState<TicketStatus>("Open");
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);
  const [page, setPage] = useState(1);
  const rows = tickets;
  const [assigning, setAssigning] = useState<Ticket | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (t) =>
        t.status === status &&
        (!onlyUnassigned || t.owner === "Unassigned") &&
        (!q || [t.subject, t.ref, t.from, t.about, t.owner].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, status, onlyUnassigned, search]);

  const resolve = (id: string) =>
    startTransition(async () => {
      const res = await resolveTicket(id);
      setError(res.ok ? "" : res.error);
    });

  const tabs = STATUSES.map((s) => ({
    key: s,
    label: s,
    count: s !== status ? ticketCounts[s] : s === "Open" ? Math.max(ticketCounts.Open, filtered.length) : filtered.length,
  }));

  const columns: Column<Ticket>[] = [
    { header: "Subject", cell: (t) => <PrimaryCell title={t.subject} sub={t.ref} href={`/support/${t.id}`} />, className: "min-w-[260px]" },
    { header: "From", cell: (t) => t.from, className: "whitespace-nowrap text-ink-tertiary" },
    { header: "About", cell: (t) => t.about, className: "whitespace-nowrap text-ink-tertiary" },
    { header: "Raised", cell: (t) => t.raised, className: "whitespace-nowrap text-ink-tertiary" },
    { header: "Owner", cell: (t) => <Pill tone={AGE_TONE[t.tone]}>{t.owner}</Pill> },
  ];

  function menuFor(t: Ticket): MenuItem[] {
    const items: MenuItem[] = [
      { label: "View ticket", icon: Eye, onClick: () => router.push(`/support/${t.id}`) },
      { label: "Assign", icon: UserPlus, onClick: () => setAssigning(t) },
    ];
    if (t.status !== "Resolved") {
      items.push({ label: "Mark resolved", icon: CheckCircle2, onClick: () => resolve(t.id) });
    }
    return items;
  }

  return (
    <div className="mx-auto flex max-w-[1440px] flex-col gap-5 px-4 pb-10 pt-8 md:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          tabs={tabs}
          value={status}
          label="Ticket status"
          onChange={(key) => {
            setStatus(key as TicketStatus);
            setPage(1);
          }}
        />
        <button
          type="button"
          aria-pressed={onlyUnassigned}
          onClick={() => {
            setOnlyUnassigned((v) => !v);
            setPage(1);
          }}
          className={cn(
            "flex h-10 items-center gap-2 rounded-xl border px-3.5 text-[14px] font-semibold leading-5",
            onlyUnassigned ? "border-brand bg-brand-subtle text-brand" : "border-hairline bg-surface text-ink-tertiary hover:bg-surface-alt",
          )}
        >
          <SlidersHorizontal size={16} />
          Filter{onlyUnassigned ? ": unassigned" : ""}
        </button>
      </div>

      {error && (
        <p role="alert" className="text-[14px] text-error-ink">
          {error}
        </p>
      )}
      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(t) => t.id}
        empty="No matching requests"
        noun={`${status.toLowerCase()} requests`}
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(t) => <RowActions viewHref={`/support/${t.id}`} viewLabel="View ticket" items={menuFor(t)} />}
      />

      <AssignTicketDialog
        ticket={assigning}
        owners={owners}
        onClose={() => setAssigning(null)}
        onAssign={async (change) => {
          if (!assigning) return;
          const res = await updateTicket(assigning.id, change);
          setError(res.ok ? "" : res.error);
          setAssigning(null);
        }}
      />
    </div>
  );
}
