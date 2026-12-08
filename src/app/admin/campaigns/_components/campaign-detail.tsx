"use client";

import { useRef, useState } from "react";
import { Button, Callout, ConfirmModal, DetailRow, FormFrame, Panel, StatCard, useToast } from "@/components/ui";
import { useCampaignActions } from "./actions";
import type { Campaign } from "./types";
import { newIdempotencyKey as newKey } from "@/redux/api/baseApi";
import { CampaignSpend } from "./campaign-spend";
import { TopUpModal } from "./top-up-modal";

const eur = (n: number) => `€${Math.round(n).toLocaleString("en")}`;

export function CampaignDetail({ campaign: c }: { campaign: Campaign }) {
  const { endCampaign, topUpCampaign } = useCampaignActions();
  const [budget, setBudget] = useState(c.budget ?? 0);
  const [ended, setEnded] = useState(c.status === "Ended");
  const [ending, setEnding] = useState(false);
  const [toppingUp, setToppingUp] = useState(false);
  const keyRef = useRef(newKey());
  const { toast, show } = useToast();

  const pct = budget > 0 ? Math.round((c.used / budget) * 100) : 0;
  const live = c.status === "Live" && !ended;
  const doubled = c.type.includes("Double");

  return (
    <>
      <FormFrame
        actions={
          <>
            <Button size="lg" disabled={ended} onClick={() => setEnding(true)}>
              End campaign
            </Button>
            <Button size="lg" variant="primary" disabled={ended} onClick={() => setToppingUp(true)}>
              Top up budget
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="Extra miles issued" value={c.extraMiles.toLocaleString("en")} sub={`Worth ${eur(c.used)} to agents`} />
            <StatCard label="Budget used" value={eur(c.used)} sub={`of ${eur(budget)} · ${pct}%`} />
            <StatCard label="Bookings" value={String(c.bookings)} sub={c.growth} />
            <StatCard label="Agents earning" value={String(c.agents)} sub="of 1,284 active" />
          </div>

          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
            <Panel title="Terms">
              <div className="-mt-1">
                <DetailRow
                  label="Type"
                  sub={doubled ? "Miles are doubled, not the booking value" : "Extra miles on top of the normal rate"}
                  value={c.type}
                />
                <DetailRow label="Applies to" sub={c.category} value={c.publisher === "Beverly" ? "All agents" : c.publisher} />
                <DetailRow label="What counts" value={`${c.counts}${c.counts === "Bookings only" ? "" : " only"}`} />
                <DetailRow label="Period" sub={ended ? "Ended" : c.daysNote} value={c.periodLong} />
                <DetailRow label="Cap per agent" sub={c.cap === "Unlimited" ? "None set" : "Per campaign"} value={c.cap} />
              </div>
            </Panel>

            <div className="flex flex-col gap-4">
              <CampaignSpend campaign={c} live={live} />
              {live && c.forecast && pct >= 40 && (
                <Callout tone="warning" title={`Budget is ${pct}% spent`}>
                  {c.forecast}
                </Callout>
              )}
              <Callout tone="neutral" title="What happens then">
                Bookings keep earning at the normal 0.5%. Agents are not told the campaign stopped,
                so end it deliberately rather than letting it run dry.
              </Callout>
            </div>
          </div>
        </div>
      </FormFrame>

      {ending && (
        <ConfirmModal
          title="End campaign"
          danger
          confirmLabel="End campaign"
          body={`${c.name} stops issuing extra miles immediately. Bookings keep earning at the normal rate.`}
          onCancel={() => setEnding(false)}
          onConfirm={async () => {
            const res = await endCampaign(c.id, "Ended by an administrator");
            setEnding(false);
            if (!res.ok) return show(res.error);
            setEnded(true);
            show(`${c.name} ended.`);
          }}
        />
      )}

      {toppingUp && (
        <TopUpModal
          currentBudget={eur(budget)}
          publisher={c.publisher}
          onClose={() => setToppingUp(false)}
          onSubmit={async (amount) => {
            const res = await topUpCampaign(c.id, Math.round(amount * 100), keyRef.current);
            if (!res.ok) return show(res.error);
            keyRef.current = newKey();
            setBudget((b) => b + amount);
            setToppingUp(false);
            show(`Budget topped up by ${eur(amount)}.`);
          }}
        />
      )}
      {toast}
    </>
  );
}
