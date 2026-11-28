"use client";

import { CircleCheck, CircleX, Eye } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  Pill,
  PrimaryCell,
  RowActions,
  SegmentedLinks,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { redemptions as seed, type FulfilmentStatus, type Redemption } from "@/features/admin/rewards/data/rewards";
import { fulfilmentTone, isOpenRedemption } from "./fulfilment";
import { rewardTabs } from "./reward-tabs";

const PAGE_SIZE = 6;

const columns: Column<Redemption>[] = [
  { header: "Agent", cell: (r) => <PrimaryCell title={r.agent} sub={r.agency} /> },
  { header: "Reward", className: "text-ink-tertiary", cell: (r) => r.reward },
  {
    header: "Cost",
    className: "text-ink-tertiary",
    cell: (r) => `${r.miles.toLocaleString("en")}${r.cash > 0 ? ` + €${r.cash}` : " miles"}`,
  },
  { header: "Claimed", className: "text-ink-tertiary", cell: (r) => r.claimed },
  { header: "Fulfilment", cell: (r) => <Pill tone={fulfilmentTone[r.status]}>{r.status}</Pill> },
];

export function RedemptionList() {
  const { search } = useGlobalSearch();
  const [items, setItems] = useState<Redemption[]>(seed);
  const [page, setPage] = useState(1);
  const [refunding, setRefunding] = useState<Redemption | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? items.filter((r) => `${r.agent} ${r.agency} ${r.reward} ${r.id}`.toLowerCase().includes(q))
      : items;
  }, [items, search]);

  const setStatus = (id: string, status: FulfilmentStatus) =>
    setItems((list) => list.map((x) => (x.id === id ? { ...x, status } : x)));

  const menuFor = (r: Redemption): MenuItem[] => [
    { label: "View redemption", icon: Eye, href: `/rewards/redemptions/${r.id}` },
    ...(isOpenRedemption(r.status)
      ? [
          {
            label: "Mark as delivered",
            icon: CircleCheck,
            onClick: () => {
              setStatus(r.id, "Delivered");
              show(`${r.id} marked as delivered.`);
            },
          },
          { label: "Cancel and refund", icon: CircleX, danger: true, onClick: () => setRefunding(r) },
        ]
      : []),
  ];

  return (
    <>
      <SegmentedLinks items={rewardTabs} active="Redemptions" />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty="No redemptions match your search."
        noun="redemptions"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(r) => (
          <RowActions
            viewLabel={`View redemption ${r.id}`}
            viewHref={`/rewards/redemptions/${r.id}`}
            menuLabel={`More actions for ${r.id}`}
            items={menuFor(r)}
          />
        )}
      />

      {refunding && (
        <ConfirmModal
          title="Cancel and refund"
          danger
          confirmLabel="Cancel and refund"
          body={`Cancelling returns ${refunding.miles.toLocaleString("en")} miles to ${refunding.agent} as a new ledger entry. The original debit is never edited.`}
          onCancel={() => setRefunding(null)}
          onConfirm={() => {
            setStatus(refunding.id, "Refunded");
            show(`${refunding.id} refunded.`);
            setRefunding(null);
          }}
        />
      )}
      {toast}
    </>
  );
}
