"use client";

import { useState } from "react";
import { Button, Callout, DetailRow, FormFrame, Panel } from "@/components/ui";
import { cn } from "@/lib/cn";
import { MILE_COST, eur } from "../data/campaigns";
import { presets, type Agent } from "../data/events";

type Props = {
  agent: Agent;
  budgetLeft: number;
  onCancel: () => void;
  onAward: (miles: number) => void;
};

const euro2 = (n: number) => `€${n.toFixed(2)}`;

export function CheckInAward({ agent, budgetLeft, onCancel, onAward }: Props) {
  const [miles, setMiles] = useState(200);
  const cost = miles * MILE_COST;
  const after = budgetLeft - cost;
  const firstName = agent.name.split(" ")[0];

  return (
    <FormFrame
      actions={
        <>
          <Button size="lg" onClick={onCancel}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" onClick={() => onAward(miles)}>
            Award {miles.toLocaleString("en")} miles
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <Panel title="How many miles?" subtitle="Presets only, in steps of 100">
            <div role="radiogroup" aria-label="Miles to award" className="flex flex-wrap gap-2.5">
              {presets.map((p) => {
                const active = p === miles;
                const affordable = p * MILE_COST <= budgetLeft;
                return (
                  <button
                    key={p}
                    type="button"
                    role="radio"
                    aria-checked={active}
                    disabled={!affordable}
                    onClick={() => setMiles(p)}
                    className={cn(
                      "h-12 min-w-[84px] rounded-xl border px-4 text-[15px] font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                      active ? "border-brand bg-brand text-white" : "border-hairline bg-surface text-ink hover:bg-surface-alt",
                    )}
                  >
                    {p.toLocaleString("en")}
                  </button>
                );
              })}
            </div>
          </Panel>

          <Panel title="What this costs you" subtitle="Checked against your budget before it is sent">
            <div className="-mt-1">
              <DetailRow label={`${miles.toLocaleString("en")} miles to ${agent.name}`} sub={`At ${euro2(MILE_COST)} a mile`} value={`−${euro2(cost)}`} />
              <DetailRow label="Budget before" value={eur(budgetLeft)} />
              <DetailRow
                label="Budget after"
                sub={`Enough for about ${Math.floor(after / cost)} more agents`}
                value={eur(after)}
              />
            </div>
          </Panel>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="Who you scanned">
            <div className="-mt-1">
              <DetailRow label="Agent" sub={`${agent.tier} · member since ${agent.since}`} value={agent.name} />
              <DetailRow label="Agency" sub={agent.city} value={agent.agency} />
              <DetailRow label="Already awarded here" sub="One award per agent" value="No" />
            </div>
          </Panel>
          <Callout tone="warning" title="This cannot be undone">
            Miles land in {firstName}&rsquo;s balance immediately. A mistake has to be reversed by Beverly.
          </Callout>
        </div>
      </div>
    </FormFrame>
  );
}
