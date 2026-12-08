"use client";

import { Writable } from "@/hooks/can";
import { useState } from "react";
import { Settings } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, CardHeader, DetailRow, StatCard } from "@/components/ui";
import type { RateVersion, Vendor, VendorCampaign } from "../../_components/types";
import { useVendorActions } from "../../_components/use-vendor-actions";
import { DetailLayout } from "../../_components/detail-layout";
import { EditTermsDialog, type Terms } from "./edit-terms-dialog";
import { StatusBanner } from "../../_components/status-banner";
import { VendorSidebar } from "./vendor-sidebar";

type Props = { vendor: Vendor; versions: RateVersion[]; campaigns: VendorCampaign[] };

export function VendorDetail({ vendor, versions, campaigns }: Props) {
  const { changeVendorRate } = useVendorActions();
  const [rate, setRate] = useState(String(vendor.rate));
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | undefined>();

  const rows: [string, string][] = [
    ["Category", vendor.category],
    ["Commission rate", `${rate}% of approved bookings`],
    ["Legal name", vendor.legalName],
    ["Registration number", vendor.registrationNumber],
    ["Country", vendor.country],
    ["Contract start", vendor.contractStart],
  ];

  const editButton = (className: string) => (
    <Writable>
      <Button className={className} onClick={() => setEditing(true)}>
        <Settings size={16} /> Edit terms
      </Button>
    </Writable>
  );

  async function save(next: Terms) {
    const res = await changeVendorRate(vendor.id, Number(next.rate), next.reason);
    if (!res.ok) return setError(res.error);
    setRate(next.rate);
    setSaved(true);
    setError(undefined);
    setEditing(false);
  }

  return (
    <>
      <PageMeta
        title={vendor.name}
        subtitle={`${vendor.category !== "Uncategorised" ? vendor.category : vendor.type}${vendor.appliedOn ? ` · vendor since ${vendor.appliedOn}` : ""}`}
        actions={editButton("hidden sm:inline-flex")}
      />
      <DetailLayout aside={<VendorSidebar versions={versions} campaigns={campaigns} />}>
        {editButton("self-start sm:hidden")}
        {saved && <StatusBanner>Terms updated. The new rate applies to bookings submitted from now on.</StatusBanner>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <StatCard label="Commission rate" value={`${rate}%`} sub="of approved bookings" />
          <StatCard label="Miles per €1,000" value={String(Math.round(Number(rate) * 100))} sub="earned by agents" />
          <StatCard
            label="Rate request"
            value={vendor.pendingRate !== null ? `${vendor.pendingRate}%` : "None"}
            sub={vendor.pendingRate !== null ? "waiting for a decision" : "nothing pending"}
          />
        </div>
        <Card>
          <CardHeader title="Commercial terms" subtitle="What agents earn on bookings with this vendor" />
          <div>
            {rows.map(([label, value]) => (
              <DetailRow key={label} inset label={label} value={value} />
            ))}
            <DetailRow inset label="Booking link" sub="Where agents go to book" value={vendor.bookingUrl} />
          </div>
        </Card>
      </DetailLayout>

      <EditTermsDialog
        open={editing}
        vendorName={vendor.name}
        terms={{ rate, reason: "" }}
        error={error}
        onClose={() => {
          setEditing(false);
          setError(undefined);
        }}
        onSave={save}
      />
    </>
  );
}
