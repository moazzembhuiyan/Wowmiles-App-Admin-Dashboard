"use client";

import { Eye, MessageCircleQuestion } from "lucide-react";
import { useState } from "react";
import { DataTable, DetailsModal, Pill, PrimaryCell, RowActions, type Column } from "@/components/ui";
import { askBeverly, loadSettlementLines } from "@/features/provider/settlements/actions";
import {
  formatCommission,
  formatGross,
  formatMoney,
  formatNet,
  type SettlementLine,
  type SettlementRun,
} from "@/features/provider/settlements/data/settlements";

const columns: Column<SettlementRun>[] = [
  { header: "Run", cell: (r) => <PrimaryCell title={r.period} sub={r.reference} /> },
  { header: "Experiences", cell: (r) => <span className="text-ink-tertiary">{r.experiences} fulfilled</span> },
  { header: "Gross", cell: (r) => <span className="text-ink-tertiary">{formatGross(r.gross)}</span> },
  { header: "Beverly commission", cell: (r) => <span className="text-ink-tertiary">{formatCommission(r.commission)}</span> },
  {
    header: "Run",
    cell: (r) => <Pill tone={r.status === "Closed" ? "neutral" : "info"}>{r.status}</Pill>,
  },
];

type Props = {
  rows: SettlementRun[];
  page: number;
  onPageChange: (page: number) => void;
  onToast: (message: string) => void;
};

/** Settlement runs with a details dialog (including the booking lines) and a way to query a run. */
export function SettlementsTable({ rows, page, onPageChange, onToast }: Props) {
  const [selected, setSelected] = useState<SettlementRun | null>(null);
  const [lines, setLines] = useState<SettlementLine[]>([]);

  const open = async (run: SettlementRun) => {
    setSelected(run);
    setLines([]);
    const result = await loadSettlementLines(run.key);
    if (result.ok) setLines(result.data);
  };

  const query = async (run: SettlementRun) => {
    const result = await askBeverly(`Question about settlement ${run.reference}`, `I have a question about my ${run.period} settlement (${run.reference}).`, crypto.randomUUID());
    onToast(result.ok ? `Your query about ${run.period} was sent to Beverly` : result.error);
  };

  return (
    <>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(r) => r.id}
        empty="No settlement runs match these filters"
        paging={{ page, onChange: onPageChange }}
        noun="settlement runs"
        actions={(r) => (
          <RowActions
            viewLabel={`View ${r.period} breakdown`}
            onView={() => open(r)}
            items={[
              { label: "View breakdown", icon: Eye, onClick: () => open(r) },
              { label: "Query this run", icon: MessageCircleQuestion, onClick: () => query(r) },
            ]}
          />
        )}
      />
      <DetailsModal
        open={selected !== null}
        title={selected ? `${selected.period} settlement` : ""}
        onClose={() => setSelected(null)}
        rows={
          selected
            ? [
                { label: "Reference", value: selected.reference },
                { label: "Experiences fulfilled", value: selected.experiences },
                { label: "Gross value", value: formatGross(selected.gross) },
                { label: "Beverly commission", value: formatCommission(selected.commission) },
                { label: selected.estimated ? "Net to you (estimate)" : "Net to you", value: formatNet(selected) },
                { label: "Waiting for attendance", value: selected.pending },
                { label: "Held by a dispute", value: selected.disputed },
                { label: "Status", value: selected.status },
                ...lines.map((l) => ({ label: `${l.publicId} · ${l.title}`, value: formatMoney(l.due) })),
              ]
            : []
        }
      />
    </>
  );
}
