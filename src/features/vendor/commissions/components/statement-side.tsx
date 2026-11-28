import { Callout, RowsCard } from "@/components/ui";
import { PAYMENT_TERMS, type Statement, type StatementStatus } from "../data/statements";
import { StatementStatusPill } from "./statement-status-pill";

export function StatementSide({ statement: s, status }: { statement: Statement; status: StatementStatus }) {
  return (
    <>
      <RowsCard
        title="Statement"
        rows={[
          { label: "Reference", value: s.reference },
          { label: "Period", value: s.range },
          { label: "Issued", value: s.issued },
          { label: "Payment terms", value: PAYMENT_TERMS },
          { label: "Status", value: <StatementStatusPill status={status} /> },
        ]}
      />
      {status === "query" && (
        <Callout tone="warning" title="Query open">
          Beverly is reviewing your query. Follow the conversation in Support and pay the undisputed amount by the due date.
        </Callout>
      )}
      <Callout tone="info" title="Something look wrong?">
        Raise a query on any line. Nothing is deleted — an agreed correction is posted as a reversal in the next statement.
      </Callout>
    </>
  );
}
