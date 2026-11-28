import { Card, Eyebrow, Pill } from "@/components/ui";
import type { RateVersion, VendorCampaign } from "@/features/admin/vendors/types";

/** Rate history and sponsored campaigns shown beside a vendor's terms. */
export function VendorSidebar({ versions, campaigns }: { versions: RateVersion[]; campaigns: VendorCampaign[] }) {
  return (
    <>
      <Card className="flex flex-col gap-3.5 p-5">
        <Eyebrow>Rate history</Eyebrow>
        {versions.length === 0 && <p className="text-[14px] text-ink-tertiary">No rate changes recorded.</p>}
        {versions.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-medium leading-5 text-ink">{i.id}</p>
              <p className="text-[12px] leading-4 text-ink-tertiary">{i.note}</p>
            </div>
            <p className="text-[16px] font-semibold text-ink">{i.amount}</p>
          </div>
        ))}
      </Card>
      <Card className="flex flex-col gap-3.5 p-5">
        <Eyebrow>Sponsored campaigns</Eyebrow>
        {campaigns.length === 0 && <p className="text-[14px] text-ink-tertiary">No campaigns yet.</p>}
        {campaigns.map((c) => (
          <div key={c.name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-medium leading-5 text-ink">{c.name}</p>
              <Pill tone={c.state === "Active" ? "success" : "neutral"}>{c.state}</Pill>
            </div>
            <p className="text-[12px] leading-4 text-ink-tertiary">{c.note}</p>
          </div>
        ))}
      </Card>
    </>
  );
}
