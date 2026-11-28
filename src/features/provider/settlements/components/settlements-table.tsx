"use client";

import { Download, Eye, MessageCircleQuestion } from "lucide-react";
import { DataTable, DetailsModal, Pill, PrimaryCell, RowActions, type Column } from "@/components/ui";
import {
  COMMISSION_RATE,
  formatCommission,
  formatGross,
  formatNet,
  type SettlementRun,
} from "@/features/provider/settlements/data/settlements";
import { useState } from "react";

const columns: Column<SettlementRun>[] = [
  { header: "Run", cell: (r) => <PrimaryCell title={r.period} sub={r.reference} /> },
  { header: "Experiences", cell: (r) => <span className="text-ink-tertiary">{r.experiences} fulfilled</span> },
  { header: "Gross", cell: (r) => <span className="text-ink-tertiary">{formatGross(r.gross)}</span> },
  { header: "Beverly commission", cell: (r) => <span className="text-ink-tertiary">{formatCommission(r.commission)}</span> },
  {
    header: "Paid",
    cell: (r) => <Pill tone={r.status === "Paid" ? "success" : "error"}>{r.status}</Pill>,
  },
];

type Props = {
  rows: SettlementRun[];
  page: number;
  onPageChange: (page: number) => void;
  onToast: (message: string) => void;
};

/** Settlement runs with a details dialog and per-row statement actions. */
export function SettlementsTable({ rows, page, onPageChange, onToast }: Props) {
  const [selected, setSelected] = useState<SettlementRun | null>(null);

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
            onView={() => setSelected(r)}
            items={[
              { label: "View breakdown", icon: Eye, onClick: () => setSelected(r) },
              {
                label: "Download statement",
                icon: Download,
                onClick: () => onToast(`Statement for ${r.period} downloaded`),
              },
              {
                label: "Query this run",
                icon: MessageCircleQuestion,
                onClick: () => onToast(`Your query about ${r.period} was sent to Beverly`),
              },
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
                { label: "Reference", value: selected.status === "Paid" ? selected.reference : "Issued at close" },
                { label: "Experiences fulfilled", value: selected.experiences },
                { label: "Gross value", value: formatGross(selected.gross) },
                { label: `Beverly commission (${COMMISSION_RATE})`, value: formatCommission(selected.commission) },
                { label: "Net to you", value: formatNet(selected) },
                { label: "Status", value: selected.status },
                { label: "Date", value: selected.dateLabel },
              ]
            : []
        }
      />
    </>
  );
}
