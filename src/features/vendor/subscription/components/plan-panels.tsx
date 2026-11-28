import { Callout, DetailRow, Panel } from "@/components/ui";
import { agreement, coverage, yearToDate } from "../data/subscription";

type Row = { label: string; sub: string; value: string };

function Rows({ rows }: { rows: Row[] }) {
  return rows.map((row) => <DetailRow key={row.label} {...row} />);
}

export function PlanMain() {
  return (
    <>
      <Panel title="What your plan covers">
        <Rows rows={coverage} />
      </Panel>
      <Panel title="This subscription year" subtitle="1 Jan – 8 Nov 2026">
        <Rows rows={yearToDate} />
      </Panel>
    </>
  );
}

export function PlanAside() {
  return (
    <>
      <Callout tone="neutral" title="Fee and commission are separate">
        The €8,000 is what you pay to be on the platform. Your commission is billed monthly and funds the miles agents earn. Tourist boards, DMOs and guides are on a free plan and pay neither.
      </Callout>
      <Panel title="Agreement">
        <Rows rows={agreement} />
      </Panel>
    </>
  );
}
