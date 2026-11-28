import { DetailRow, Panel } from "@/components/ui";
import { eur, type Campaign } from "../data/campaigns";

const change = (now: number, before: number) => (before > 0 ? ` (${now >= before ? "+" : ""}${Math.round(((now - before) / before) * 100)}%)` : "");

/** "Is it working?" and "Who is using it" panels for a campaign with results. */
export function CampaignPerformance({ campaign: c }: { campaign: Campaign }) {
  const r = c.results;
  if (!r) {
    return (
      <Panel title="Is it working?" subtitle="Results appear once the campaign has reservations">
        <p className="rounded-xl bg-surface-alt px-4 py-8 text-center text-[14px] text-ink-tertiary">
          No reservations yet.
        </p>
      </Panel>
    );
  }
  const [res, resBefore] = r.reservations;

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Is it working?" subtitle="Compared with the same number of days before the campaign">
        <div className="-mt-1">
          <DetailRow label="Reservations" sub={`Up from ${resBefore}`} value={`${res}${change(res, resBefore)}`} />
          <DetailRow label="Awaiting your answer" sub="Reservations that locked this campaign" value={r.awaiting} />
          <DetailRow label="Extra miles funded" sub={`${eur(c.spent)} spent so far`} value={r.bonusMiles.toLocaleString("en")} />
        </div>
      </Panel>
      <Panel title="Who is using it" subtitle="Top agencies since the campaign began">
        <div className="-mt-1">
          {r.topAgencies.length === 0 ? (
            <p className="py-4 text-center text-[14px] text-ink-tertiary">No approved reservations yet.</p>
          ) : (
            r.topAgencies.map((a) => (
              <DetailRow
                key={a.name}
                label={a.name}
                sub={`${a.reservations} ${a.reservations === 1 ? "reservation" : "reservations"}`}
                value={`${a.bonusMiles.toLocaleString("en")} bonus miles`}
              />
            ))
          )}
        </div>
      </Panel>
    </div>
  );
}
