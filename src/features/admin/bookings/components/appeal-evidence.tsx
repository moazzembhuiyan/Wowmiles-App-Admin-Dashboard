import type { ReactNode } from "react";
import { Callout, Card, CardHeader, DetailRow } from "@/components/ui";
import { eur, type Appeal } from "@/features/admin/bookings/types";

/** A statement of what one side said, under the card's own heading. */
function Statement({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-1 px-5 py-3.5">
      <p className="text-[16px] font-medium leading-6 text-ink">What they said</p>
      <div className="text-[14px] leading-5 text-ink-tertiary">{children}</div>
    </div>
  );
}

/** Why the supplier rejected the booking, and the evidence they gave. */
export function SupplierCase({ appeal: a }: { appeal: Appeal }) {
  return (
    <Card>
      <CardHeader title={`Why ${a.supplier} rejected or cancelled it`} subtitle={a.rejectedOn ? `Decided ${a.rejectedOn} by ${a.rejectedBy}` : "The supplier’s side"} />
      <DetailRow inset label="Appeal reason" value={a.reason} />
      <div className="border-t border-hairline">
        <Statement>{a.supplierSaid}</Statement>
      </div>
      <DetailRow inset label="Evidence" sub={a.supplierUploaded} value={a.supplierFile} />
    </Card>
  );
}

/** Why the agent disagrees, and the evidence they gave. */
export function AgentCase({ appeal: a }: { appeal: Appeal }) {
  return (
    <Card>
      <CardHeader title="Why the agent disagrees" subtitle={`Appealed ${a.raised} by ${a.agent}`} />
      <Statement>{a.agentSaid}</Statement>
      <DetailRow inset label="Evidence" sub={a.agentUploaded} value={a.agentFile} />
    </Card>
  );
}

/** What each possible ruling would mean, plus the transparency note. */
export function DecisionOutcomes({ appeal: a }: { appeal: Appeal }) {
  const outcomes = [
    {
      who: "The agent",
      text: `Miles are credited to ${a.agent} and ${a.supplier} is billed the commission`,
      amount: eur(a.agentValue),
    },
    { who: "The supplier", text: "No miles, no commission", amount: "€0" },
    { who: "A middle value", text: "You can set the figure yourself", amount: "Custom" },
  ];

  return (
    <>
      <Card>
        <CardHeader title="If you decide for…" />
        {outcomes.map((o) => (
          <DetailRow key={o.who} inset label={o.who} sub={o.text} value={o.amount} />
        ))}
      </Card>
      <Callout tone="info" title="Both sides see your decision">
        Whatever you decide is final and appears in the agent’s ledger and the supplier’s statement with your note
        attached.
      </Callout>
    </>
  );
}
