"use client";

import { Writable } from "@/features/auth/can";
import { useState } from "react";
import { Settings } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, CardHeader, DetailRow, StatCard } from "@/components/ui";
import { eur, vendorDetail, type Vendor } from "@/features/admin/vendors/data/vendors";
import { DetailLayout } from "./detail-layout";
import { EditTermsDialog, type Terms } from "./edit-terms-dialog";
import { StatusBanner } from "./status-banner";
import { VendorSidebar } from "./vendor-sidebar";

export function VendorDetail({ vendor }: { vendor: Vendor }) {
  const [terms, setTerms] = useState<Terms>({ rate: String(vendor.rate), fee: String(vendor.fee) });
  const [editing, setEditing] = useState(false);
  const [saved, setSaved] = useState(false);

  const rows: [string, string][] = [
    ["Category", vendor.category],
    ["Commission rate", `${terms.rate}% of approved turnover`],
    ["Annual subscription", eur(Number(terms.fee) || 0)],
    ["Subscription status", "Paid · renews 1 Sep 2027"],
    ["Launch concession", "None"],
    ["Invoicing", "Monthly, in arrears"],
    ["Contract version", "v2 · signed 24 Oct 2026"],
  ];

  const editButton = (className: string) => (
    <Writable>
      <Button className={className} onClick={() => setEditing(true)}>
        <Settings size={16} /> Edit terms
      </Button>
    </Writable>
  );

  return (
    <>
      <PageMeta
        title={vendor.name}
        subtitle={`${vendor.type} · vendor since September 2026`}
        actions={editButton("hidden sm:inline-flex")}
      />
      <DetailLayout aside={<VendorSidebar />}>
        {editButton("self-start sm:hidden")}
        {saved && <StatusBanner>Terms updated. A new contract version will apply from the next invoice.</StatusBanner>}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <StatCard label="Approved turnover" value={vendorDetail.turnover} sub="since September" />
          <StatCard label="Commissions" value={eur(vendor.owed)} sub={`at ${terms.rate}%`} />
          <StatCard label="Miles funded" value={vendorDetail.funded} sub="€12,400 of rewards" />
        </div>
        <Card>
          <CardHeader title="Commercial terms" subtitle="Version 2 · effective 1 November 2026" />
          <div>
            {rows.map(([label, value]) => (
              <DetailRow key={label} inset label={label} value={value} />
            ))}
            <DetailRow inset label="Booking link" sub="Where agents go to book" value="emirates.com/booking" />
          </div>
        </Card>
      </DetailLayout>

      <EditTermsDialog
        open={editing}
        vendorName={vendor.name}
        terms={terms}
        onClose={() => setEditing(false)}
        onSave={(next) => {
          setTerms(next);
          setSaved(true);
          setEditing(false);
        }}
      />
    </>
  );
}
