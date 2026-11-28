"use client";

import { CircleCheck, CircleX, MessageSquareMore, UserX } from "lucide-react";
import { DataTable, Pill, PrimaryCell, RowActions, type Column, type MenuItem } from "@/components/ui";
import { STATUS_TONE, type ProviderRequest } from "../data/requests";
import type { RequestDialogState } from "./request-dialogs";

const columns: Column<ProviderRequest>[] = [
  { header: "Request", cell: (r) => <PrimaryCell title={r.publicId} sub={r.redeemed} href={`/provider/requests/${r.id}`} /> },
  { header: "Agent", cell: (r) => `${r.agent} · ${r.agency}` },
  { header: "Experience", cell: (r) => r.experience },
  { header: "Guests", cell: (r) => r.guestCount },
  { header: "Respond by", cell: (r) => r.respondBy },
  { header: "Status", cell: (r) => <Pill tone={STATUS_TONE[r.status]}>{r.status}</Pill> },
];

type RequestTableProps = {
  rows: ProviderRequest[];
  page: number;
  onPageChange: (page: number) => void;
  onDecide: (dialog: RequestDialogState) => void;
  empty: string;
};

/** Decisions are offered while a request awaits the provider; attendance once it is upcoming. */
function decisionItems(request: ProviderRequest, onDecide: RequestTableProps["onDecide"]): MenuItem[] {
  if (request.status === "Upcoming") {
    return [
      { label: "Mark attended", icon: CircleCheck, onClick: () => onDecide({ kind: "attended", request }) },
      { label: "Guest did not arrive", icon: UserX, danger: true, onClick: () => onDecide({ kind: "dispute", request }) },
    ];
  }
  if (request.status !== "Awaiting you") return [];
  return [
    { label: "Confirm booking", icon: CircleCheck, onClick: () => onDecide({ kind: "confirm", request }) },
    { label: "Ask for a change", icon: MessageSquareMore, onClick: () => onDecide({ kind: "change", request }) },
    { label: "Reject", icon: CircleX, danger: true, onClick: () => onDecide({ kind: "reject", request }) },
  ];
}

export function RequestTable({ rows, page, onPageChange, onDecide, empty }: RequestTableProps) {
  return (
    <DataTable
      columns={columns}
      rows={rows}
      rowKey={(r) => r.id}
      empty={empty}
      noun="requests"
      paging={{ page, onChange: onPageChange }}
      actions={(r) => (
        <RowActions
          viewHref={`/provider/requests/${r.id}`}
          viewLabel={`View ${r.publicId}`}
          menuLabel={`Actions for ${r.publicId}`}
          items={decisionItems(r, onDecide)}
        />
      )}
    />
  );
}
