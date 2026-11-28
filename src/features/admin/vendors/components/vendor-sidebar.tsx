import { Card, Eyebrow, Pill } from "@/components/ui";
import { vendorDetail } from "@/features/admin/vendors/data/vendors";

/** Recent invoices and sponsored campaigns shown beside a vendor's terms. */
export function VendorSidebar() {
  return (
    <>
      <Card className="flex flex-col gap-3.5 p-5">
        <Eyebrow>Recent invoices</Eyebrow>
        {vendorDetail.invoices.map((i) => (
          <div key={i.id} className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-medium leading-5 text-ink">{i.id}</p>
              <p className="text-[12px] leading-4 text-success-ink">{i.note}</p>
            </div>
            <p className="text-[16px] font-semibold text-ink">{i.amount}</p>
          </div>
        ))}
      </Card>
      <Card className="flex flex-col gap-3.5 p-5">
        <Eyebrow>Sponsored campaigns</Eyebrow>
        {vendorDetail.campaigns.map((c) => (
          <div key={c.name} className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-[14px] font-medium leading-5 text-ink">{c.name}</p>
              <Pill tone={c.state === "Live" ? "success" : "neutral"}>{c.state}</Pill>
            </div>
            <p className="text-[12px] leading-4 text-ink-tertiary">{c.note}</p>
          </div>
        ))}
      </Card>
    </>
  );
}
