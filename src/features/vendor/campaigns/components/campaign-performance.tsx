import { DetailRow, Panel } from "@/components/ui";
import { eur, type Campaign } from "../data/campaigns";

const TOP_AGENCIES = [
  { name: "Gulf Horizon Travel", share: 0.23 },
  { name: "Pearl Voyages", share: 0.17 },
  { name: "Nordic Voyages AS", share: 0.13 },
];

const change = (now: number, before: number) => `+${Math.round(((now - before) / before) * 100)}%`;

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
  const [value, valueBefore] = r.trackedValue;
  const [agencies, agenciesBefore] = r.agencies;

  return (
    <div className="flex flex-col gap-4">
      <Panel title="Is it working?" subtitle="Compared with the same number of days before the campaign">
        <div className="-mt-1">
          <DetailRow label="Reservations" sub={`Up from ${resBefore}`} value={`${res} (${change(res, resBefore)})`} />
          <DetailRow label="Tracked value" sub={`Up from ${eur(valueBefore)}`} value={`${eur(value)} (${change(value, valueBefore)})`} />
          <DetailRow label="Agencies selling you" sub={`Up from ${agenciesBefore}`} value={`${agencies} (+${agencies - agenciesBefore})`} />
        </div>
      </Panel>
      <Panel title="Who is using it" subtitle="Top agencies since the campaign began">
        <div className="-mt-1">
          {TOP_AGENCIES.map((a) => (
            <DetailRow
              key={a.name}
              label={a.name}
              sub={`${Math.round(res * a.share)} reservations`}
              value={`${eur(c.spent * a.share)} of budget`}
            />
          ))}
        </div>
      </Panel>
    </div>
  );
}
