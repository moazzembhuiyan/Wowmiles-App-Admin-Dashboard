"use client";

import { useRewardActions } from "./actions";
import { newIdempotencyKey as newKey } from "@/redux/api/baseApi";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button, Callout, ConfirmModal, DetailRow, FormFrame, Panel, Pill, useToast } from "@/components/ui";
import type { Dispute, DisputeOutcome, FulfilmentStatus, Redemption } from "./types";
import { DisputeResolveDialog, OUTCOME_LABEL } from "./dispute-resolve-dialog";
import { fulfilmentTone } from "./fulfilment";
import { FulfilmentSteps } from "./fulfilment-steps";

const MILE_VALUE_EUR = 0.1;
const REDIRECT_DELAY_MS = 1200;

const eur = (n: number) => `€${n.toFixed(2)}`;

export function RedemptionDetail({ redemption: r }: { redemption: Redemption }) {
  const router = useRouter();
  const { fulfilRedemption, refundRedemption } = useRewardActions();
  const [status, setStatus] = useState<FulfilmentStatus>(r.status);
  const [confirming, setConfirming] = useState(false);
  const [dispute, setDispute] = useState<Dispute | null>(r.dispute);
  const [resolving, setResolving] = useState(false);
  const keyRef = useRef(newKey());
  const { toast, show } = useToast();

  const closed = status === "Delivered" || status === "Refunded";
  const disputeOpen = dispute?.status === "open";

  const resolved = (outcome: DisputeOutcome, note: string) => {
    setResolving(false);
    setDispute((d) => (d ? { ...d, status: "resolved", outcome, note } : d));
    if (outcome === "refund") setStatus("Refunded");
    if (outcome === "settle") setStatus("Delivered");
    show(`Dispute on ${r.publicId} resolved.`);
    router.refresh();
  };
  const miles = r.miles.toLocaleString("en");

  const refund = async () => {
    const res = await refundRedemption(r.id, "Refunded by an administrator", keyRef.current);
    setConfirming(false);
    if (!res.ok) return show(res.error);
    setStatus("Refunded");
    show(`${r.publicId} refunded.`);
    window.setTimeout(() => router.push("/admin/rewards/redemptions"), REDIRECT_DELAY_MS);
  };

  return (
    <>
      <FormFrame
        actions={
          <>
            <Button size="lg" disabled={closed} onClick={() => setConfirming(true)}>
              Cancel and refund
            </Button>
            <Button
              size="lg"
              variant="primary"
              disabled={closed || disputeOpen}
              onClick={async () => {
                const res = await fulfilRedemption(r.id);
                if (!res.ok) return show(res.error);
                setStatus("Delivered");
                show(`${r.publicId} marked as delivered.`);
              }}
            >
              Mark as delivered
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="Redemption">
              <div className="-mt-1">
                <DetailRow label="Agent" sub={r.tier ? `${r.agency} · ${r.tier}` : r.agency} value={r.agent} />
                <DetailRow label="Reward" sub={r.rewardSub} value={r.reward} />
                <DetailRow
                  label="Paid in miles"
                  sub={`${miles} miles at ${eur(MILE_VALUE_EUR)}`}
                  value={eur(r.miles * MILE_VALUE_EUR)}
                />
                <DetailRow
                  label="Paid in cash"
                  sub={r.cash > 0 ? "Miles plus cash reward" : "Not a miles plus cash reward"}
                  value={eur(r.cash)}
                />
                <DetailRow label="Cost to Beverly" sub="What the supplier invoices" value={eur(r.cost)} />
                <DetailRow label="Status" value={<Pill tone={fulfilmentTone[status]}>{status}</Pill>} />
              </div>
            </Panel>

            {dispute && (
              <Panel
                title="Dispute"
                subtitle={disputeOpen ? "Resolve it before the redemption can be delivered" : "Resolved"}
              >
                <div className="-mt-1">
                  <DetailRow label="Reason" sub={dispute.opened ? `Opened ${dispute.opened}` : undefined} value={dispute.reason} />
                  {dispute.details && <DetailRow label="Details" value={dispute.details} />}
                  {!disputeOpen && dispute.outcome && (
                    <DetailRow label="Outcome" sub={dispute.note || undefined} value={OUTCOME_LABEL[dispute.outcome]} />
                  )}
                </div>
                {disputeOpen && (
                  <Button variant="primary" className="mt-4" onClick={() => setResolving(true)}>
                    Resolve dispute
                  </Button>
                )}
              </Panel>
            )}

            <Panel title="Fulfilment" subtitle="Each step is written to the ledger">
              <FulfilmentSteps redemption={r} status={status} />
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            <Panel title="Voucher">
              <div className="-mt-1">
                <DetailRow label="Code" value={r.code} />
                <DetailRow
                  label="Voucher expires"
                  sub="The miles themselves do not"
                  value={r.expires === "n/a" ? "No expiry" : r.expires}
                />
              </div>
            </Panel>
            <Callout tone="info" title="Refunds go back as miles">
              Cancelling returns {miles} miles to the agent as a new ledger entry. The original debit
              is never edited.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {confirming && (
        <ConfirmModal
          title="Cancel and refund"
          danger
          confirmLabel="Cancel and refund"
          body={`${miles} miles will be returned to ${r.agent} as a new ledger entry.`}
          onCancel={() => setConfirming(false)}
          onConfirm={refund}
        />
      )}
      {resolving && <DisputeResolveDialog redemption={{ ...r, dispute }} onClose={() => setResolving(false)} onResolved={resolved} />}
      {toast}
    </>
  );
}
