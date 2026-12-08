"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { MILE_COST } from "./campaigns";
import { clockTime, type Agent, type Award, type EventInfo, type ScanProblem } from "./events";
import { useCampaignActions } from "./use-campaign-actions";
import { CheckInAward } from "./check-in-award";
import { CheckInResult } from "./check-in-result";
import { CheckInScan } from "./check-in-scan";

type Stage =
  | { kind: "scan" }
  | { kind: "award"; agent: Agent; scannedAt: string }
  | { kind: "done"; agent: Agent; miles: number; claimId: string; time: string };

/** Event check-in: scan an agent, pick the miles, see the result. Lookup and award go to the backend; the recent list only shows this session. */
export function CheckInFlow({ event }: { event: EventInfo }) {
  const { awardMiles, lookupAgent } = useCampaignActions();
  const [stage, setStage] = useState<Stage>({ kind: "scan" });
  const [remaining, setRemaining] = useState<number | null>(event.remainingMiles);
  const [checkedIn, setCheckedIn] = useState(event.checkedIn);
  const [awarded, setAwarded] = useState(event.milesAwarded);
  const [awards, setAwards] = useState<Award[]>([]);

  const budgetLeft = remaining === null ? Infinity : remaining * MILE_COST;
  const backToScan = () => setStage({ kind: "scan" });

  /** Returns the reason a code cannot be used, otherwise moves on to the award step. */
  async function scan(code: string): Promise<ScanProblem | null> {
    const found = await lookupAgent(event.id, code);
    if (!found.ok) {
      return "problem" in found ? found.problem : { state: "Not authorised", message: found.error };
    }
    setRemaining(found.remainingMiles);
    setStage({ kind: "award", agent: found.agent, scannedAt: clockTime() });
    return null;
  }

  /** Returns an error message, or null once the award is recorded. */
  async function award(agent: Agent, miles: number, key: string): Promise<string | null> {
    const result = await awardMiles(event.id, agent.registrationId, event.fixed ? null : miles, key);
    if (!result.ok) return result.error;
    const time = clockTime();
    const credited = result.data.miles || miles;
    setRemaining(result.data.remainingMiles);
    setCheckedIn((n) => n + 1);
    setAwarded((n) => n + result.data.miles);
    setAwards((list) => [{ name: agent.name, agency: agent.agency, time, miles: credited }, ...list]);
    setStage({ kind: "done", agent, miles: credited, claimId: result.data.publicId || agent.publicId, time });
    return null;
  }

  if (stage.kind === "award") {
    return (
      <>
        <PageMeta title={stage.agent.name} subtitle={`${stage.agent.agency} · ${stage.agent.tier} · scanned ${stage.scannedAt}`} />
        <CheckInAward event={event} agent={stage.agent} budgetLeft={budgetLeft} onCancel={backToScan} onAward={(miles, key) => award(stage.agent, miles, key)} />
      </>
    );
  }

  if (stage.kind === "done") {
    return (
      <>
        <PageMeta title={`${stage.miles} miles awarded`} subtitle={`${stage.agent.name} · ${stage.agent.agency} · ${stage.time}`} />
        <CheckInResult
          event={event}
          agent={stage.agent}
          miles={stage.miles}
          claimId={stage.claimId}
          budgetLeft={budgetLeft}
          onNext={backToScan}
        />
      </>
    );
  }

  return (
    <>
      <PageMeta title="Event check-in" subtitle={`${event.name} · ${event.venue} · ${event.runs}`} />
      <CheckInScan
        event={event}
        budgetLeft={budgetLeft}
        checkedIn={checkedIn}
        awarded={awarded}
        awards={awards}
        onScan={scan}
      />
    </>
  );
}
