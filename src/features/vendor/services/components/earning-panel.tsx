import { Callout, DetailRow, Panel } from "@/components/ui";
import { MILES_PER_EURO, formatRate } from "../data/services";

/** Read-only explanation of how a service earns agents miles; rates are contractual. */
export function EarningPanel({ rate = null }: { rate?: number | null }) {
  return (
    <>
      <Panel title="Earning" subtitle="Agents earn from your commission, never from the ticket price">
        <DetailRow label="Commission rate" sub="Set by Beverly on approval" value={formatRate(rate)} />
        <DetailRow label="Miles per €1 of commission" sub="Set by Beverly" value={MILES_PER_EURO} />
        <DetailRow label="Mile value to agents" sub="Fixed platform-wide" value="€0.10" />
        <p className="mt-2 border-t border-hairline pt-3.5 text-[14px] leading-5 text-ink-tertiary">
          A €2,000 booking pays €10 commission, which funds {10 * MILES_PER_EURO} miles for the agent.
        </p>
      </Panel>
      <Callout tone="neutral" title="Goes to Beverly first">
        New services sit in Pending review until Beverly approves them. Agents cannot book or earn on a service until it is live.
      </Callout>
      <Callout tone="info" title="Rates are contractual">
        You cannot raise or lower your commission rate here. Ask Beverly to amend the contract first.
      </Callout>
    </>
  );
}
