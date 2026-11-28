"use client";

import { CircleCheck, CircleX, Eye } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  SegmentedLinks,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { fulfilRedemption, refundRedemption } from "@/features/admin/rewards/actions";
import { newKey } from "@/features/admin/new-key";
import type { FulfilmentStatus, Redemption, RedemptionTab } from "@/features/admin/rewards/types";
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
  {
    header: "Fulfilment",
    cell: (r) => (
      <span className="flex flex-wrap items-center gap-1.5">
        <Pill tone={fulfilmentTone[r.status]}>{r.status}</Pill>
        {r.dispute?.status === "open" && <Pill tone="warning">Dispute open</Pill>}
      </span>
    ),
  },
];

export function RedemptionList({ redemptions: seed, tab }: { redemptions: Redemption[]; tab: RedemptionTab }) {
  const { search } = useGlobalSearch();
  const [items, setItems] = useState<Redemption[]>(seed);
  const [page, setPage] = useState(1);
  const [refunding, setRefunding] = useState<Redemption | null>(null);
  const keys = useRef(new Map<string, string>());
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q
      ? items.filter((r) => `${r.agent} ${r.agency} ${r.reward} ${r.publicId}`.toLowerCase().includes(q))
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
            onClick: async () => {
              const res = await fulfilRedemption(r.id);
              if (!res.ok) return show(res.error);
              setStatus(r.id, "Delivered");
              show(`${r.publicId} marked as delivered.`);
            },
          },
          { label: "Cancel and refund", icon: CircleX, danger: true, onClick: () => setRefunding(r) },
        ]
      : []),
  ];

  return (
    <>
      <SegmentedLinks items={rewardTabs} active="Redemptions" />

      <PillTabs
        label="Redemption view"
        value={tab}
        tabs={[
          { key: "all", label: "All redemptions", href: "/rewards/redemptions" },
          { key: "disputed", label: "Open disputes", href: "/rewards/redemptions?tab=disputed" },
        ]}
      />

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(r) => r.id}
        empty={tab === "disputed" ? "No open disputes." : "No redemptions match your search."}
        noun="redemptions"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
        actions={(r) => (
          <RowActions
            viewLabel={`View redemption ${r.publicId}`}
            viewHref={`/rewards/redemptions/${r.id}`}
            menuLabel={`More actions for ${r.publicId}`}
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
          onConfirm={async () => {
            const target = refunding;
            const key = keys.current.get(target.id) ?? newKey();
            keys.current.set(target.id, key);
            const res = await refundRedemption(target.id, "Refunded by an administrator", key);
            setRefunding(null);
            if (!res.ok) return show(res.error);
            setStatus(target.id, "Refunded");
            show(`${target.publicId} refunded.`);
          }}
        />
      )}
      {toast}
    </>
  );
}
