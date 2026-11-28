"use client";

import { Writable } from "@/features/auth/can";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Award } from "lucide-react";
import { Button, DataTable, Pill, PrimaryCell, useToast } from "@/components/ui";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import { awardMiles } from "@/features/admin/events/actions";
import type { AttendanceData, EventRow } from "@/features/admin/events/types";
import { AwardMilesModal } from "@/features/admin/events/components/award-miles-modal";
import { AwardRules, SponsorBudget } from "@/features/admin/events/components/budget-panels";

const PAGE_SIZE = 5;

/** `null` = modal closed; `""` = open with no preselected agent. */
type AwardTarget = string | null;

export function EventAttendance({ event, attendance }: { event: EventRow; attendance: AttendanceData }) {
  const { search } = useGlobalSearch();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const rows = attendance.attendees;
  const [page, setPage] = useState(1);
  const [awardTarget, setAwardTarget] = useState<AwardTarget>(null);
  const { toast, show } = useToast();

  const unawarded = rows.filter((r) => r.miles === null);
  const totalMiles = event.awardedMiles;
  const charged = event.awarded;
  const awardsMade = event.awardedCount;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? rows.filter((r) => [r.name, r.agency, r.tier].some((v) => v.toLowerCase().includes(q))) : rows;
  }, [rows, search]);

  const openAward = (agentId?: string) => setAwardTarget(agentId ?? unawarded[0]?.id ?? "");

  const award = async (agentId: string, miles: number, reason: string, key: string) => {
    const res = await awardMiles(event.id, agentId, miles, reason, key);
    if (!res.ok) return res.error;
    setAwardTarget(null);
    show(`${miles} miles awarded`);
    startTransition(() => router.refresh());
    return null;
  };

  return (
    <>
      <PageMeta
        title={event.name}
        subtitle={`${event.sponsor} · ${event.dates} · ${event.venue}`}
        actions={
          <Writable>
            <Button variant="primary" onClick={() => openAward()}>
              <Award size={16} /> <span className="hidden sm:inline">Award miles</span>
            </Button>
          </Writable>
        }
      />
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <DataTable
          rows={filtered}
          rowKey={(r) => r.id}
          paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
          summary={() => `${attendance.attended} agents checked in · ${awardsMade} awarded`}
          empty="No agents match your search"
          columns={[
            { header: "Agent", width: "26%", cell: (r) => <PrimaryCell title={r.name} sub={r.tier} /> },
            { header: "Agency", cell: (r) => <span className="text-ink-tertiary">{r.agency}</span> },
            { header: "Checked in", cell: (r) => <span className="text-ink-tertiary">{r.checkedIn}</span> },
            {
              header: "Miles",
              cell: (r) =>
                r.miles ? (
                  <span className="text-[16px] font-medium text-warning-ink">{r.miles}</span>
                ) : (
                  <span className="text-ink-tertiary">—</span>
                ),
            },
            {
              header: "Status",
              cell: (r) => (r.miles ? <Pill tone="success">Awarded</Pill> : <Pill tone="warning">Not awarded</Pill>),
            },
          ]}
          actions={(r) => (r.miles === null ? (
              <Writable>
                <Button onClick={() => openAward(r.id)}>Award</Button>
              </Writable>
            ) : null)}
        />

        <div className="flex flex-col gap-4">
          <SponsorBudget
            sponsor={event.sponsor}
            budget={event.budget}
            charged={charged}
            milesAwarded={totalMiles}
            awardsMade={awardsMade}
            totalAgents={attendance.attended}
          />
          <AwardRules sponsor={event.sponsor} award={event.award.min === event.award.max ? `${event.award.min} miles` : `${event.award.min.toLocaleString("en-GB")} to ${event.award.max.toLocaleString("en-GB")} miles`} />
        </div>
      </div>

      {awardTarget !== null && (
        <AwardMilesModal
          sponsor={event.sponsor}
          candidates={unawarded}
          initialId={awardTarget || null}
          award={event.award}
          budgetLeft={event.budget - charged}
          onClose={() => setAwardTarget(null)}
          onAward={award}
        />
      )}
      {toast}
    </>
  );
}
