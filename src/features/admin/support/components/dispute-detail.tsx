"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { Button, Callout, Card, CardHeader, ConfirmModal, DetailRow, FormActionBar } from "@/components/ui";
import { DetailLayout } from "./detail-layout";

type Outcome = "refund" | "chase" | "reject";

const OUTCOMES: Record<Outcome, { title: string; body: string; cta: string; result: string; danger?: boolean }> = {
  refund: {
    title: "Refund 1,200 miles?",
    body: "A new credit of 1,200 miles is written to the agent ledger. The original debit stays in place.",
    cta: "Refund 1,200 miles",
    result: "Refunded: 1,200 miles credited as a new ledger entry.",
  },
  chase: {
    title: "Chase the provider?",
    body: "Desert Rose Tours is asked to confirm the redemption again. The ticket stays open and the ledger does not change.",
    cta: "Send reminder",
    result: "Provider chased. The ticket stays open.",
  },
  reject: {
    title: "Reject this dispute?",
    body: "Provider evidence is accepted and the agent is told the redemption stands. The ledger does not change.",
    cta: "Reject dispute",
    result: "Dispute rejected. Provider evidence accepted.",
    danger: true,
  },
};

export function DisputeDetail({ ticketId }: { ticketId: string }) {
  const [pending, setPending] = useState<Outcome | null>(null);
  const [done, setDone] = useState<Outcome | null>(null);
  const copy = pending ? OUTCOMES[pending] : null;

  return (
    <>
      <DetailLayout
        aside={
          <>
            <Callout title="The debit is not edited">
              Refunding writes a new credit of 1,200 miles. The original debit stays in the ledger so both sides of the story survive.
            </Callout>
            <Callout tone="warning" title="Cost falls on Beverly">
              If the provider is paid and the agent is refunded, Beverly carries the €120. Recover it from the provider separately.
            </Callout>
          </>
        }
      >
        {done && (
          <div role="status" className="flex items-center gap-2 rounded-[14px] bg-success-subtle px-4 py-3 text-[14px] font-medium text-success-ink">
            <CheckCircle2 size={16} /> {OUTCOMES[done].result}
          </div>
        )}
        <Card>
          <CardHeader title="What is disputed" />
          <div className="pb-1.5">
            <DetailRow inset label="Redemption" sub="Claimed 1 November" value="RDM-2026-0388" />
            <DetailRow inset label="Reward" sub="Provider confirms, not instant" value="Desert safari for two" />
            <DetailRow inset label="Miles debited" sub="Worth €120" value="1,200" />
            <DetailRow inset label="Provider" sub="Marked as confirmed on 2 Nov" value="Desert Rose Tours" />
            <DetailRow inset label="Agent says" value="Nothing received" />
          </div>
        </Card>
        <Card>
          <CardHeader title="How it can be settled" subtitle="Each option writes its own ledger entry" />
          <div className="pb-1.5">
            <DetailRow inset label="Refund the miles" sub="1,200 miles returned as a new entry" value="Agent made whole" />
            <DetailRow inset label="Ask the provider again" sub="Ticket stays open" value="No ledger change" />
            <DetailRow inset label="Reject the dispute" sub="Provider evidence accepted" value="No ledger change" />
          </div>
        </Card>
      </DetailLayout>

      <FormActionBar>
        <Button disabled={!!done} onClick={() => setPending("reject")}>
          Reject dispute
        </Button>
        <Button disabled={!!done} onClick={() => setPending("chase")}>
          Chase provider
        </Button>
        <Button variant="primary" disabled={!!done} onClick={() => setPending("refund")}>
          Refund 1,200 miles
        </Button>
      </FormActionBar>

      <ConfirmModal
        open={!!copy}
        title={copy?.title ?? ""}
        body={
          <>
            <span className="block text-[14px] leading-5">{ticketId} · Reward never arrived</span>
            <span className="mt-2 block">{copy?.body}</span>
          </>
        }
        confirmLabel={copy?.cta ?? ""}
        danger={copy?.danger}
        onCancel={() => setPending(null)}
        onConfirm={() => {
          setDone(pending);
          setPending(null);
        }}
      />
    </>
  );
}
