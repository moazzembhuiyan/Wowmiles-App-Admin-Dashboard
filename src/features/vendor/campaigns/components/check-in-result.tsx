import { CircleCheck } from "lucide-react";
import { Button, Callout, DetailRow, FormFrame, LinkButton, Panel } from "@/components/ui";
import { eur } from "../data/campaigns";
import type { Agent, EventInfo } from "../data/events";

const EDGE_CASES = [
  { label: "Already awarded", sub: "Shows the original award, issues nothing", value: "No charge" },
  { label: "Budget exhausted", sub: "Scanning stops until you top up", value: "Blocked" },
  { label: "Code not recognised", sub: "Wrong event, expired or not a WowMiles code", value: "Blocked" },
  { label: "Not authorised", sub: "Your account cannot award at this event", value: "Blocked" },
  { label: "No connection", sub: "Nothing is credited until it reaches the server", value: "Retry" },
];

type Props = {
  event: EventInfo;
  agent: Agent;
  miles: number;
  claimId: string;
  budgetLeft: number;
  onNext: () => void;
};

export function CheckInResult({ event, agent, miles, claimId, budgetLeft, onNext }: Props) {
  return (
    <FormFrame
      actions={
        <>
          <LinkButton href="/vendor/campaigns" variant="secondary" size="lg">
            Done
          </LinkButton>
          <Button size="lg" variant="primary" onClick={onNext}>
            Scan the next agent
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4">
          <div role="status">
            <Callout tone="success" title="Awarded" icon={CircleCheck}>
              {agent.name} now has {miles.toLocaleString("en")} more miles. They have been notified in the app and the award is logged against {event.name}.
            </Callout>
          </div>
          <Panel title="Award record" subtitle="Kept for reconciliation">
            <div className="-mt-1">
              <DetailRow label="Claim ID" sub="Unique — a repeat scan returns this same award" value={claimId} />
              <DetailRow label="Agent" sub={agent.agency} value={agent.name} />
              <DetailRow label="Awarded by" sub="Emirates stand staff" value="Farah Saeed" />
              <DetailRow label="Event" sub="Funded by Emirates" value={event.name} />
              <DetailRow label="Budget left" sub="After this award" value={eur(budgetLeft)} />
            </div>
          </Panel>
        </div>

        <Panel title="If a scan does not work" subtitle="What the screen shows instead">
          <div className="-mt-1">
            {EDGE_CASES.map((c) => (
              <DetailRow key={c.label} {...c} />
            ))}
          </div>
        </Panel>
      </div>
    </FormFrame>
  );
}
