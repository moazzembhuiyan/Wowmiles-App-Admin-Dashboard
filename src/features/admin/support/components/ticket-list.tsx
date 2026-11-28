"use client";

import { useMemo, useState } from "react";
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
import {
  STATUSES,
  tickets as seed,
  ticketCounts,
  type AgeTone,
  type Ticket,
  type TicketStatus,
} from "@/features/admin/support/data/support";
import { AssignTicketDialog } from "./assign-ticket-dialog";

const PAGE_SIZE = 6;

const AGE_TONE: Record<AgeTone, PillTone> = { amber: "warning", red: "error", green: "success" };

export function TicketList() {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const [status, setStatus] = useState<TicketStatus>("Open");
  const [onlyUnassigned, setOnlyUnassigned] = useState(false);
  const [page, setPage] = useState(1);
  const [rows, setRows] = useState<Ticket[]>(seed);
  const [assigning, setAssigning] = useState<Ticket | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (t) =>
        t.status === status &&
        (!onlyUnassigned || t.owner === "Unassigned") &&
        (!q || [t.subject, t.id, t.from, t.about, t.owner].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, status, onlyUnassigned, search]);

  const patch = (id: string, changes: Partial<Ticket>) =>
    setRows((r) => r.map((t) => (t.id === id ? { ...t, ...changes } : t)));

  const tabs = STATUSES.map((s) => ({
    key: s,
    label: s,
    count: s !== status ? ticketCounts[s] : s === "Open" ? Math.max(ticketCounts.Open, filtered.length) : filtered.length,
  }));

  const columns: Column<Ticket>[] = [
    { header: "Subject", cell: (t) => <PrimaryCell title={t.subject} sub={t.id} href={`/support/${t.id}`} />, className: "min-w-[260px]" },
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
      items.push({ label: "Mark resolved", icon: CheckCircle2, onClick: () => patch(t.id, { status: "Resolved" }) });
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
        onClose={() => setAssigning(null)}
        onAssign={(owner, nextStatus) => {
          if (assigning) patch(assigning.id, { owner: owner.split(" · ")[0], status: nextStatus });
          setAssigning(null);
        }}
      />
    </div>
  );
}
