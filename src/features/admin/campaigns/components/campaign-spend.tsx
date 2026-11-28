import { DetailRow, Panel } from "@/components/ui";
import type { Campaign } from "@/features/admin/campaigns/data/campaigns";

const WEEK_SHARE = [0.2228, 0.2826, 0.3315, 0.1631];
const BOOKING_SHARE = [28, 35, 41, 18];

const eur = (n: number) => `€${Math.round(n).toLocaleString("en")}`;

/** Splits `total` into integer parts proportional to `shares`; the last part absorbs rounding. */
function split(total: number, shares: number[]) {
  const sum = shares.reduce((a, b) => a + b, 0);
  const parts = shares.map((s) => Math.round((total * s) / sum));
  parts[parts.length - 1] += total - parts.reduce((a, b) => a + b, 0);
  return parts;
}

/** Weekly breakdown of the extra miles charged to the campaign publisher. */
export function CampaignSpend({ campaign: c, live }: { campaign: Campaign; live: boolean }) {
  const spend = c.used > 0 ? split(c.used, WEEK_SHARE) : [];
  const bookings = c.bookings > 0 ? split(c.bookings, BOOKING_SHARE) : [];

  return (
    <Panel title="Where the budget went" subtitle={`Extra miles charged to ${c.publisher}`}>
      {spend.length > 0 ? (
        <div className="-mb-1 mt-1">
          {spend.map((amount, i) => (
            <DetailRow
              key={i}
              label={`Week ${i + 1}${i === spend.length - 1 && live ? " so far" : ""}`}
              sub={`${bookings[i] ?? 0} bookings`}
              value={eur(amount)}
            />
          ))}
        </div>
      ) : (
        <p className="text-[14px] text-ink-tertiary">No spend yet.</p>
      )}
    </Panel>
  );
}
