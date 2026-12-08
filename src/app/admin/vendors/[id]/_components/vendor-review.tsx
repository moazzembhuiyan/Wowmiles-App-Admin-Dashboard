"use client";

import { useState } from "react";
import Link from "next/link";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, ConfirmModal, DetailRow, FormActionBar, useToast } from "@/components/ui";
import type { Vendor, VendorDoc } from "../../_components/types";
import { useVendorActions } from "../../_components/use-vendor-actions";
import { DetailLayout } from "../../_components/detail-layout";
import { ReviewDocuments } from "./review-documents";
import { StatusBanner } from "../../_components/status-banner";

type Result = "approved" | "rejected";

export function VendorReview({ vendor, docs: initialDocs }: { vendor: Vendor; docs: VendorDoc[] }) {
  const { checkVendorDocument, setVendorStatus } = useVendorActions();
  const [result, setResult] = useState<Result | null>(null);
  const [docs, setDocs] = useState(initialDocs);
  const [busy, setBusy] = useState(false);
  const [confirmReject, setConfirmReject] = useState(false);
  const { toast, show } = useToast();
  const hasBadDocument = docs.some((d) => !d.ok);

  const banner: Record<Result, string> = {
    approved: `${vendor.name} is approved and live in the directory.`,
    rejected: `${vendor.name} was rejected. The vendor is hidden from the directory.`,
  };

  async function decide(status: "active" | "hidden") {
    const res = await setVendorStatus(vendor.id, status);
    if (!res.ok) return show(res.error);
    setResult(status === "active" ? "approved" : "rejected");
  }

  async function checkDoc(doc: VendorDoc, status: "checked" | "rejected") {
    setBusy(true);
    const note = status === "rejected" ? "Please upload a current copy." : undefined;
    const res = await checkVendorDocument(vendor.id, doc.id, status, note);
    setBusy(false);
    if (!res.ok) return show(res.error);
    setDocs((list) =>
      list.map((d) =>
        d.id === doc.id
          ? { ...d, status, ok: status === "checked", note: status === "checked" ? "Checked" : `Rejected: ${note}` }
          : d,
      ),
    );
    show(status === "checked" ? `${doc.name} marked as checked.` : `Asked ${vendor.name} for a new ${doc.name}.`);
  }

  return (
    <>
      <PageMeta title={vendor.name} subtitle={`${vendor.appliedOn ? `Applied ${vendor.appliedOn} · ` : ""}awaiting verification`} />
      <DetailLayout
        aside={
          <>
            <Card>
              <CardHeader title="Proposed terms" subtitle="From the category default" />
              <div className="pb-1.5">
                <DetailRow inset label="Category" value={vendor.category} />
                <DetailRow inset label="Commission rate" sub="All commission funds the agent's miles" value={`${vendor.rate}%`} />
              </div>
            </Card>
            {hasBadDocument && (
              <Callout tone="warning" title="A document needs attention">
                A document is expired or was rejected. Approving now means payouts could fail, so ask for a current one first.
              </Callout>
            )}
          </>
        }
      >
        {result && (
          <StatusBanner>
            {banner[result]}
            <Link href="/admin/vendors" className="ml-auto font-semibold underline">
              Back to vendors
            </Link>
          </StatusBanner>
        )}
        <Card>
          <CardHeader title="Company" subtitle="As submitted by the supplier" />
          <div className="pb-1.5">
            <DetailRow inset label="Legal name" value={vendor.legalName} />
            <DetailRow inset label="Trading name" sub="Shown to agents" value={vendor.name} />
            <DetailRow inset label="Country" value={vendor.country} />
            <DetailRow inset label="Registration number" value={vendor.registrationNumber} />
            <DetailRow inset label="Website" value={vendor.website} />
          </div>
        </Card>
        <ReviewDocuments docs={docs} busy={busy} onCheck={(d) => checkDoc(d, "checked")} onAsk={(d) => checkDoc(d, "rejected")} />
      </DetailLayout>

      <FormActionBar>
        <Button disabled={!!result} onClick={() => setConfirmReject(true)}>
          Reject
        </Button>
        <Button variant="primary" disabled={!!result} onClick={() => decide("active")}>
          Approve vendor
        </Button>
      </FormActionBar>

      <ConfirmModal
        open={confirmReject}
        title="Reject this vendor?"
        body={`${vendor.name} will stay hidden from the directory. You can reinstate it later.`}
        confirmLabel="Reject vendor"
        danger
        onCancel={() => setConfirmReject(false)}
        onConfirm={() => {
          setConfirmReject(false);
          void decide("hidden");
        }}
      />
      {toast}
    </>
  );
}
