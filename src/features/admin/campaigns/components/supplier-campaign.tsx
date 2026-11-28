"use client";

import { useState } from "react";
import { Button, Callout, ConfirmModal, DetailRow, FormFrame, Panel, useToast } from "@/components/ui";
import type { SupplierCampaign } from "@/features/admin/campaigns/data/campaigns";
import { MessageSupplierModal } from "./message-supplier-modal";

export function SupplierCampaignView({ campaign: c }: { campaign: SupplierCampaign }) {
  const [paused, setPaused] = useState(false);
  const [pausing, setPausing] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const { toast, show } = useToast();

  const campaignName = c.title.split(" — ")[0];

  return (
    <>
      <FormFrame
        actions={
          <>
            <Button size="lg" disabled={paused} onClick={() => setPausing(true)}>
              {paused ? "Paused" : "Pause campaign"}
            </Button>
            <Button size="lg" variant="primary" onClick={() => setMessaging(true)}>
              Message the supplier
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="What they published" subtitle="Submitted from the vendor portal">
              <div className="-mt-1">
                <DetailRow label="Vendor" sub={c.vendorSub} value={c.vendor} />
                <DetailRow label="Type" value={c.type} />
                <DetailRow label="Period" sub={c.periodSub} value={c.period} />
                <DetailRow label="Budget offered" sub={c.budgetSub} value={c.budgetOffered} />
                <DetailRow label="Message" value={c.message} />
              </div>
            </Panel>
            <Panel title="What it will cost them" subtitle={c.basedOn}>
              <div className="-mt-1">
                <DetailRow label="Expected bookings" value={c.expectedBookings} />
                <DetailRow label="Normal miles" sub={c.normalSub} value={c.normalMiles} />
                <DetailRow label="Extra miles under campaign" sub={c.extraSub} value={c.extraMiles} />
                <DetailRow
                  label="Budget needed"
                  sub={c.budgetNeededSub}
                  value={c.budgetNeeded}
                  valueClassName="text-success-ink"
                />
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            <Callout tone="warning" title="Suppliers do not need approval">
              Suppliers publish their own campaigns. You see them here to monitor spend and step in
              if something is wrong.
            </Callout>
            <Callout tone="neutral" title={c.blockedNote}>
              {c.headline}
            </Callout>
          </div>
        </div>
      </FormFrame>

      {pausing && (
        <ConfirmModal
          title="Pause campaign"
          confirmLabel="Pause campaign"
          body={`${campaignName} stays hidden from agents until ${c.vendor} resumes it.`}
          onCancel={() => setPausing(false)}
          onConfirm={() => {
            setPaused(true);
            setPausing(false);
            show("Campaign paused.");
          }}
        />
      )}

      {messaging && (
        <MessageSupplierModal
          vendor={c.vendor}
          initialMessage={`Hi, your ${campaignName} campaign has no budget set, so agents cannot see it yet. Please set an amount in the vendor portal.`}
          onClose={() => setMessaging(false)}
          onSend={() => {
            setMessaging(false);
            show(`Message sent to ${c.vendor}.`);
          }}
        />
      )}
      {toast}
    </>
  );
}
