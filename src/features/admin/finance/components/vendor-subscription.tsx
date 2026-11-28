"use client";

import Link from "next/link";
import { useState } from "react";
import { Button, Callout, Card, FormFrame, Overlay, buttonClass, useToast } from "@/components/ui";
import type { VendorSubscription } from "@/features/admin/finance/data/finance";
import { CurrentPlanCard } from "./current-plan-card";
import { UpgradeRequestCard } from "./upgrade-request-card";

export function VendorSubscriptionView({ sub }: { sub: VendorSubscription }) {
  const [confirming, setConfirming] = useState(false);
  const [approved, setApproved] = useState(false);
  const { toast, show } = useToast();
  const upgrade = sub.upgrade;

  const approve = () => {
    setApproved(true);
    setConfirming(false);
    show("Upgrade approved");
  };

  return (
    <FormFrame
      actions={
        <>
          <Link href="/finance/subscriptions" className={buttonClass({ size: "lg" })}>
            Cancel
          </Link>
          <Button size="lg" variant="primary" disabled={approved} onClick={() => setConfirming(true)}>
            {approved ? "Upgrade approved" : "Approve upgrade"}
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          <CurrentPlanCard sub={sub} approved={approved} />
          <Card>
            <div className="px-5 pb-3 pt-[18px]">
              <h2 className="text-[18px] font-semibold leading-[26px] tracking-[-0.108px] text-ink">Invoices</h2>
              <p className="mt-1 text-[14px] leading-5 text-ink-tertiary">
                Subscription only. Commission settlements sit on the Invoices tab.
              </p>
            </div>
            <ul>
              {sub.invoices.map((i) => (
                <li key={i.ref} className="flex items-center justify-between gap-4 border-t border-hairline px-5 py-3.5">
                  <div>
                    <p className="text-[16px] font-medium leading-6">{i.ref}</p>
                    <p className="text-[14px] leading-5 text-ink-tertiary">{i.period}</p>
                  </div>
                  <p className="shrink-0 text-[16px] leading-6">
                    {i.amount} · {i.status}
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </div>
        <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <UpgradeRequestCard upgrade={upgrade} />
          {approved ? (
            <Callout tone="success" title="Upgrade approved">
              {sub.name} moves to {upgrade.plan} from the next renewal. They have been notified.
            </Callout>
          ) : (
            <Callout tone="warning" title="Awaiting your decision">
              A waived subscription is not cash received. An in-kind deliverable is a contract obligation, not
              catalogue stock — do not count its value twice.
            </Callout>
          )}
          <Callout tone="neutral" title="Rate is separate">
            Subscription tier and commission rate are set independently. A premium plan does not automatically raise the
            rate.
          </Callout>
        </div>
      </div>
      {confirming && (
        <Overlay
          title={`Approve ${sub.name}'s upgrade?`}
          subtitle={`${upgrade.from} to ${upgrade.plan} at ${upgrade.fee} a year`}
          onClose={() => setConfirming(false)}
          footer={
            <>
              <Button onClick={() => setConfirming(false)}>Cancel</Button>
              <Button variant="primary" onClick={approve}>
                Approve upgrade
              </Button>
            </>
          }
        >
          <p className="text-[14px] leading-5 text-ink-tertiary">
            The new fee applies from the next renewal. The commission rate stays as it is.
          </p>
        </Overlay>
      )}
      {toast}
    </FormFrame>
  );
}
