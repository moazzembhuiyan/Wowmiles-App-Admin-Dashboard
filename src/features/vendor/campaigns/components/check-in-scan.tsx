"use client";

import { Info, QrCode } from "lucide-react";
import { useState } from "react";
import { Button, Callout, Card, CardHeader, DetailRow, PageBody, Panel, StatCard } from "@/components/ui";
import { eur, MILE_COST } from "../data/campaigns";
import type { Award, EventInfo, ScanProblem } from "../data/events";
import { ManualCodeDialog } from "./manual-code-dialog";

type Props = {
  event: EventInfo;
  budgetLeft: number;
  checkedIn: number;
  awarded: number;
  awards: Award[];
  /** Resolve a code; returns why it was refused, or null on success. */
  onScan: (code: string) => Promise<ScanProblem | null>;
};

export function CheckInScan({ event, budgetLeft, checkedIn, awarded, awards, onScan }: Props) {
  const [manual, setManual] = useState(false);
  const [error, setError] = useState<ScanProblem | null>(null);

  return (
    <PageBody className="gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Budget left" value={eur(budgetLeft)} sub={event.budget === null ? "No budget limit" : `Of ${eur(event.budget)} for this event`} />
        <StatCard label="Checked in" value={String(checkedIn)} sub="Agents awarded at this event" />
        <StatCard label="Miles awarded" value={awarded.toLocaleString("en")} sub={`Worth ${eur(awarded * MILE_COST)}`} />
        <StatCard label="Average award" value={String(checkedIn ? Math.round(awarded / checkedIn) : 0)} sub="Miles per agent" />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          {error && (
            <div role="alert">
              <Callout tone={error.state === "Already awarded" ? "warning" : "error"} title={`${error.state}. Nothing was awarded`}>
                {error.message}
              </Callout>
            </div>
          )}
          <section className="flex flex-col items-center gap-3 rounded-[18px] border-2 border-dashed border-hairline bg-surface px-6 py-14 text-center">
            <span className="flex size-14 items-center justify-center rounded-2xl bg-surface-alt text-ink-tertiary">
              <QrCode size={26} />
            </span>
            <h2 className="text-[20px] font-semibold leading-7 text-ink">Scan the agent&rsquo;s QR code</h2>
            <p className="text-[14px] leading-5 text-ink-tertiary">Their code is in the WowMiles app under the event ticket</p>
            <div className="mt-1 flex flex-wrap justify-center gap-3">
              <Button variant="primary" onClick={() => setManual(true)}>Enter the code by hand</Button>
            </div>
          </section>

          <Card>
            <CardHeader title="Checked in this session" />
            <div className="px-5">
              {awards.length === 0 && <p className="py-4 text-center text-[14px] text-ink-tertiary">No one checked in yet.</p>}
              {awards.slice(0, 5).map((a) => (
                <DetailRow key={`${a.name}-${a.time}`} label={a.name} sub={`${a.agency} · ${a.time}`} value={`${a.miles} miles`} />
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="This event">
            <div className="-mt-1">
              <DetailRow label="Budget" sub="Set by Beverly" value={event.budget === null ? "None" : eur(event.budget)} />
              <DetailRow label="Award" sub={event.fixed ? "Fixed for this event" : "Pick within the range"} value={event.fixed ? `${event.presets[0]?.toLocaleString("en")} miles` : `${event.presets[0]?.toLocaleString("en")} – ${event.presets[event.presets.length - 1]?.toLocaleString("en")}`} />
              <DetailRow label="Per agent" sub="Enforced on scan" value="Once only" />
              <DetailRow label="Runs until" value={event.endsOn} />
            </div>
          </Panel>
          <Callout tone="info" title="Event miles are funded separately" icon={Info}>
            This comes out of the event budget, not your booking commission. When the budget runs out, scanning stops.
          </Callout>
        </div>
      </div>

      {manual && (
        <ManualCodeDialog
          onClose={() => setManual(false)}
          onSubmit={async (code) => {
            const problem = await onScan(code);
            setError(problem);
            return problem ? `${problem.state}. ${problem.message}` : null;
          }}
        />
      )}
    </PageBody>
  );
}
