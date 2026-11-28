"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { MILE_COST } from "../data/campaigns";
import { UNAUTHORISED_CODE, agents, clockTime, findAgent, presets, recentAwards, type Agent, type Award, type EventInfo, type ScanProblem } from "../data/events";
import { CheckInAward } from "./check-in-award";
import { CheckInResult } from "./check-in-result";
import { CheckInScan } from "./check-in-scan";

type Stage =
  | { kind: "scan" }
  | { kind: "award"; agent: Agent; scannedAt: string }
  | { kind: "done"; agent: Agent; miles: number; claimId: string; time: string };

const CLAIM_BASE = 4612;

/** Event check-in: scan an agent, pick the miles, see the result. All state is local to the prototype. */
export function CheckInFlow({ event }: { event: EventInfo }) {
  const [stage, setStage] = useState<Stage>({ kind: "scan" });
  const [budgetLeft, setBudgetLeft] = useState(event.budgetLeft);
  const [checkedIn, setCheckedIn] = useState(event.checkedIn);
  const [awarded, setAwarded] = useState(event.milesAwarded);
  const [awards, setAwards] = useState<Award[]>(recentAwards);

  const backToScan = () => setStage({ kind: "scan" });
  const minAward = presets[0] * MILE_COST;

  /** Returns the reason a code cannot be used, otherwise moves on to the award step. */
  function scan(code: string): ScanProblem | null {
    if (budgetLeft < minAward) {
      return { state: "Budget exhausted", message: "The event budget is spent. Scanning stops until you top it up." };
    }
    if (code.trim().toUpperCase() === UNAUTHORISED_CODE) {
      return { state: "Not authorised", message: "This agent is not registered for this event, or your account cannot award here." };
    }
    const agent = findAgent(code);
    if (!agent) {
      return { state: "Code not recognised", message: "It may be for another event, expired or not a WowMiles code." };
    }
    const earlier = awards.find((a) => a.name === agent.name);
    if (earlier) {
      return {
        state: "Already awarded",
        message: `${agent.name} was awarded ${earlier.miles} miles at ${earlier.time}. Nothing more was issued.`,
      };
    }
    setStage({ kind: "award", agent, scannedAt: clockTime() });
    return null;
  }

  function simulateScan(): ScanProblem | null {
    const next = agents.find((a) => !awards.some((w) => w.name === a.name));
    return next ? scan(next.code) : { state: "Already awarded", message: "Every demo agent has already been awarded." };
  }

  function award(agent: Agent, miles: number) {
    const time = clockTime();
    setBudgetLeft((b) => b - miles * MILE_COST);
    setCheckedIn((n) => n + 1);
    setAwarded((n) => n + miles);
    setAwards((list) => [{ name: agent.name, agency: agent.agency, time, miles }, ...list]);
    setStage({ kind: "done", agent, miles, claimId: `EVT-2026-0${CLAIM_BASE + checkedIn - event.checkedIn}`, time });
  }

  if (stage.kind === "award") {
    return (
      <>
        <PageMeta title={stage.agent.name} subtitle={`${stage.agent.agency} · ${stage.agent.tier} · scanned ${stage.scannedAt}`} />
        <CheckInAward agent={stage.agent} budgetLeft={budgetLeft} onCancel={backToScan} onAward={(miles) => award(stage.agent, miles)} />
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
        onSimulate={simulateScan}
      />
    </>
  );
}
