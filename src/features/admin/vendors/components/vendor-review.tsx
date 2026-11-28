"use client";

import { useState } from "react";
import Link from "next/link";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, ConfirmModal, DetailRow, FormActionBar } from "@/components/ui";
import { reviewDocs, type Vendor } from "@/features/admin/vendors/data/vendors";
import { DetailLayout } from "./detail-layout";
import { ReviewDocuments } from "./review-documents";
import { StatusBanner } from "./status-banner";

type Result = "approved" | "rejected" | "asked";

export function VendorReview({ vendor }: { vendor: Vendor }) {
  const [result, setResult] = useState<Result | null>(null);
  const [confirmReject, setConfirmReject] = useState(false);
  const hasExpiredDocument = reviewDocs.some((d) => !d.ok);

  const banner: Record<Result, string> = {
    approved: `${vendor.name} is approved and live in the directory.`,
    rejected: `${vendor.name} was rejected. The supplier has been told.`,
    asked: "Request sent. We asked for a current bank confirmation letter.",
  };

  return (
    <>
      <PageMeta title={vendor.name} subtitle="Applied 28 October · awaiting verification" />
      <DetailLayout
        aside={
          <>
            <Card>
              <CardHeader title="Proposed terms" subtitle="From the category default" />
              <div className="pb-1.5">
                <DetailRow inset label="Category" value="Experiences" />
                <DetailRow inset label="Commission rate" sub="Commission × 7.5 gives the agent's miles" value="2%" />
                <DetailRow inset label="Annual fee" sub="From €1,200" value="€1,200" />
              </div>
            </Card>
            {hasExpiredDocument && (
              <Callout tone="warning" title="One document is expired">
                The bank letter expired in September. Approving now means payouts could fail, so ask for a current one first.
              </Callout>
            )}
          </>
        }
      >
        {result && (
          <StatusBanner>
            {banner[result]}
            {result !== "asked" && (
              <Link href="/vendors" className="ml-auto font-semibold underline">
                Back to vendors
              </Link>
            )}
          </StatusBanner>
        )}
        <Card>
          <CardHeader title="Company" subtitle="As submitted by the supplier" />
          <div className="pb-1.5">
            <DetailRow inset label="Legal name" value="Desert Rose Tours LLC" />
            <DetailRow inset label="Trading name" sub="Shown to agents" value="Desert Rose Tours" />
            <DetailRow inset label="Country" value="Oman" />
            <DetailRow inset label="Registration number" value="OM-1104-22871" />
            <DetailRow inset label="Website" value="desertrosetours.om" />
          </div>
        </Card>
        <ReviewDocuments />
      </DetailLayout>

      <FormActionBar>
        <Button disabled={!!result} onClick={() => setConfirmReject(true)}>
          Reject
        </Button>
        <Button disabled={!!result} onClick={() => setResult("asked")}>
          Ask for a document
        </Button>
        <Button variant="primary" disabled={result === "approved" || result === "rejected"} onClick={() => setResult("approved")}>
          Approve vendor
        </Button>
      </FormActionBar>

      <ConfirmModal
        open={confirmReject}
        title="Reject this vendor?"
        body={`${vendor.name} will be told the application was not accepted. They can apply again later.`}
        confirmLabel="Reject vendor"
        danger
        onCancel={() => setConfirmReject(false)}
        onConfirm={() => {
          setResult("rejected");
          setConfirmReject(false);
        }}
      />
    </>
  );
}
