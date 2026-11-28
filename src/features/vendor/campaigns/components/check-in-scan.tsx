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
  onScan: (code: string) => ScanProblem | null;
  onSimulate: () => ScanProblem | null;
};

export function CheckInScan({ event, budgetLeft, checkedIn, awarded, awards, onScan, onSimulate }: Props) {
  const [manual, setManual] = useState(false);
  const [error, setError] = useState<ScanProblem | null>(null);

  return (
    <PageBody className="gap-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Budget left" value={eur(budgetLeft)} sub={`Of ${eur(event.budget)} for this event`} />
        <StatCard label="Checked in today" value={String(checkedIn)} sub={`Across ${event.staff} staff`} />
        <StatCard label="Miles awarded" value={awarded.toLocaleString("en")} sub={`Worth ${eur(awarded * MILE_COST)}`} />
        <StatCard label="Average award" value={String(Math.round(awarded / checkedIn))} sub="Miles per agent" />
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
            <h2 className="text-[20px] font-semibold leading-7 text-ink">Point the camera at the agent&rsquo;s QR code</h2>
            <p className="text-[14px] leading-5 text-ink-tertiary">Their code is in the WowMiles app under the event ticket</p>
            <div className="mt-1 flex flex-wrap justify-center gap-3">
              <Button onClick={() => setManual(true)}>Enter the code by hand</Button>
              <Button variant="ghost" onClick={() => setError(onSimulate())}>
                Simulate a scan
              </Button>
            </div>
          </section>

          <Card>
            <CardHeader title="Checked in just now" />
            <div className="px-5">
              {awards.slice(0, 5).map((a) => (
                <DetailRow key={`${a.name}-${a.time}`} label={a.name} sub={`${a.agency} · ${a.time}`} value={`${a.miles} miles`} />
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Panel title="This event">
            <div className="-mt-1">
              <DetailRow label="Budget" sub="Prepaid by Emirates" value={eur(event.budget)} />
              <DetailRow label="Award range" sub="Steps of 100" value="100 – 1,000" />
              <DetailRow label="Per agent" sub="Enforced on scan" value="Once only" />
              <DetailRow label="Runs until" value={event.endsOn} />
            </div>
          </Panel>
          <Callout tone="info" title="Event miles are funded separately" icon={Info}>
            This comes out of your event budget, not your booking commission. When the budget runs out, scanning stops.
          </Callout>
        </div>
      </div>

      {manual && (
        <ManualCodeDialog
          onClose={() => setManual(false)}
          onSubmit={(code) => {
            const problem = onScan(code);
            setError(problem);
            return problem ? `${problem.state}. ${problem.message}` : null;
          }}
        />
      )}
    </PageBody>
  );
}
