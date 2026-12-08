"use client";

import { useState } from "react";
import { Button, Callout, ConfirmModal, DetailRow, FormFrame, Panel, useToast } from "@/components/ui";
import { useCampaignActions } from "./actions";
import type { SupplierCampaign } from "./types";
import { MessageSupplierModal } from "./message-supplier-modal";

export function SupplierCampaignView({ campaign: c }: { campaign: SupplierCampaign }) {
  const { messageSupplier, pauseCampaign, resumeCampaign } = useCampaignActions();
  const [paused, setPaused] = useState(c.paused);
  const [pausing, setPausing] = useState(false);
  const [messaging, setMessaging] = useState(false);
  const { toast, show } = useToast();

  const campaignName = c.title.split(" — ")[0];

  return (
    <>
      <FormFrame
        actions={
          <>
            {paused ? (
              <Button
                size="lg"
                onClick={async () => {
                  const res = await resumeCampaign(c.id);
                  if (!res.ok) return show(res.error);
                  setPaused(false);
                  show("Campaign resumed.");
                }}
              >
                Resume campaign
              </Button>
            ) : (
              <Button size="lg" onClick={() => setPausing(true)}>
                Pause campaign
              </Button>
            )}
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
          onConfirm={async () => {
            const res = await pauseCampaign(c.id, "Paused by an administrator");
            setPausing(false);
            if (!res.ok) return show(res.error);
            setPaused(true);
            show("Campaign paused.");
          }}
        />
      )}

      {messaging && (
        <MessageSupplierModal
          vendor={c.vendor}
          initialMessage={`Hi, your ${campaignName} campaign has no budget set, so agents cannot see it yet. Please set an amount in the vendor portal.`}
          onClose={() => setMessaging(false)}
          onSend={async (body) => {
            const res = await messageSupplier(c.id, body);
            if (!res.ok) return show(res.error);
            setMessaging(false);
            show(`Message sent to ${c.vendor}.`);
          }}
        />
      )}
      {toast}
    </>
  );
}
