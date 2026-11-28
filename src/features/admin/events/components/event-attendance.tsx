"use client";

import { Writable } from "@/features/auth/can";
import { useMemo, useState } from "react";
import { Award } from "lucide-react";
import { Button, DataTable, Pill, PrimaryCell, useToast } from "@/components/ui";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import { attendees as seed, type Attendee, type EventRow } from "@/features/admin/events/data/events";
import { MILE_VALUE } from "@/features/admin/events/data/format";
import { AwardMilesModal } from "@/features/admin/events/components/award-miles-modal";
import { AwardRules, SponsorBudget } from "@/features/admin/events/components/budget-panels";

const PAGE_SIZE = 5;
/** Checked-in agents, miles and awards that exist beyond the sample rows listed here. */
const TOTAL_AGENTS = 39;
const BASE_MILES = 7800;
const BASE_AWARDS = 3;

/** `null` = modal closed; `""` = open with no preselected agent. */
type AwardTarget = string | null;

export function EventAttendance({ event }: { event: EventRow }) {
  const { search } = useGlobalSearch();
  const [rows, setRows] = useState<Attendee[]>(seed);
  const [page, setPage] = useState(1);
  const [awardTarget, setAwardTarget] = useState<AwardTarget>(null);
  const { toast, show } = useToast();

  const unawarded = rows.filter((r) => r.miles === null);
  const newlyAwarded = rows.filter((r, i) => r.miles !== null && seed[i].miles === null);
  const totalMiles = BASE_MILES + newlyAwarded.reduce((sum, r) => sum + (r.miles ?? 0), 0);
  const charged = Math.round(totalMiles * MILE_VALUE);
  const awardsMade = BASE_AWARDS + newlyAwarded.length;

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? rows.filter((r) => [r.name, r.agency, r.tier].some((v) => v.toLowerCase().includes(q))) : rows;
  }, [rows, search]);

  const openAward = (agentId?: string) => setAwardTarget(agentId ?? unawarded[0]?.id ?? "");

  const award = (agentId: string, miles: number) => {
    setRows((prev) => prev.map((r) => (r.id === agentId ? { ...r, miles } : r)));
    setAwardTarget(null);
    show(`${miles} miles awarded`);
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
          summary={() => `${TOTAL_AGENTS} agents checked in · ${awardsMade} awarded`}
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
            totalAgents={TOTAL_AGENTS}
          />
          <AwardRules sponsor={event.sponsor} />
        </div>
      </div>

      {awardTarget !== null && (
        <AwardMilesModal
          sponsor={event.sponsor}
          candidates={unawarded}
          initialId={awardTarget || null}
          budgetLeft={event.budget - charged}
          onClose={() => setAwardTarget(null)}
          onAward={award}
        />
      )}
      {toast}
    </>
  );
}
