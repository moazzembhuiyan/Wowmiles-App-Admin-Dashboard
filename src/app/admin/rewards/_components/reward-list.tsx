"use client";

import { CircleX, Clock, Eye, Plus, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { PAGE_LIMIT } from "@/lib/paging";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  DetailsModal,
  Pill,
  RowActions,
  SegmentedLinks,
  useToast,
  type Column,
  type PillTone,
} from "@/components/ui";
import { useRewardActions } from "./actions";
import type { Reward, RewardStatus } from "./types";
import { RewardThumb } from "./reward-icon";
import { RewardSidebar } from "./reward-sidebar";
import { rewardTabs } from "./reward-tabs";

const PAGE_SIZE = PAGE_LIMIT;

const statusTone: Record<RewardStatus, PillTone> = {
  Live: "success",
  Platinum: "brand",
  Draft: "neutral",
  Hidden: "neutral",
};

const money = (n: number) => `€${n.toLocaleString("en")}`;

const columns: Column<Reward>[] = [
  {
    header: "Reward",
    cell: (r) => (
      <div className="flex items-center gap-3">
        <RewardThumb icon={r.icon} />
        <div className="min-w-0">
          <p className="text-[16px] font-medium leading-6">{r.name}</p>
          <p className="text-[14px] text-ink-tertiary">{r.sub}</p>
        </div>
      </div>
    ),
  },
  { header: "Mile price", className: "text-[18px] font-semibold", cell: (r) => r.miles.toLocaleString("en") },
  { header: "Our cost", className: "text-ink-tertiary", cell: (r) => money(r.cost) },
  { header: "Redeemed", className: "text-ink-tertiary", cell: (r) => r.redeemed },
  { header: "Status", cell: (r) => <Pill tone={statusTone[r.status]}>{r.status}</Pill> },
];

export function RewardList({ rewards: seed }: { rewards: Reward[] }) {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const { archiveReward, duplicateReward, setRewardHidden } = useRewardActions();
  const [items, setItems] = useSyncedState<Reward[]>(seed);
  const [page, setPage] = useState(1);
  const [viewing, setViewing] = useState<Reward | null>(null);
  const [deleting, setDeleting] = useState<Reward | null>(null);
  const { toast, show } = useToast();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return q ? items.filter((r) => `${r.name} ${r.sub}`.toLowerCase().includes(q)) : items;
  }, [items, search]);

  const duplicate = async (r: Reward) => {
    const res = await duplicateReward(r.id);
    if (!res.ok) return show(res.error);
    setItems((list) => {
      const i = list.findIndex((x) => x.id === r.id);
      const copy: Reward = { ...r, id: `${r.id}-copy-${Date.now()}`, name: `${r.name} (copy)`, status: "Draft", redeemed: 0 };
      return [...list.slice(0, i + 1), copy, ...list.slice(i + 1)];
    });
    show(`${r.name} duplicated as a draft.`);
  };

  /** Hidden and draft rewards are published (a duplicate starts as a draft); live ones are hidden. */
  const toggleHidden = async (r: Reward) => {
    const publish = r.status === "Hidden" || r.status === "Draft";
    const res = await setRewardHidden(r.id, !publish);
    if (!res.ok) return show(res.error);
    setItems((list) => list.map((x) => (x.id === r.id ? { ...x, status: publish ? "Live" : "Hidden" } : x)));
    if (r.status === "Draft") show(`${r.name} is now in the catalogue.`);
    else show(publish ? `${r.name} is back in the catalogue.` : `${r.name} hidden from the catalogue.`);
  };

  const confirmDelete = async (r: Reward) => {
    const res = await archiveReward(r.id);
    setDeleting(null);
    if (!res.ok) return show(res.error);
    setItems((list) => list.filter((x) => x.id !== r.id));
    show(`${r.name} deleted.`);
  };

  return (
    <>
      <SegmentedLinks items={rewardTabs} active="Catalogue" />

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_306px]">
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(r) => r.id}
          empty="No rewards match your search."
          noun="rewards"
          paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
          actions={(r) => (
            <RowActions
              viewLabel={`View ${r.name}`}
              onView={() => setViewing(r)}
              menuLabel={`More actions for ${r.name}`}
              items={[
                { label: "View reward", icon: Eye, onClick: () => setViewing(r) },
                { label: "Edit reward", icon: Settings, onClick: () => router.push(`/admin/rewards/${r.id}/edit`) },
                { label: "Duplicate", icon: Plus, onClick: () => duplicate(r) },
                {
                  label:
                    r.status === "Draft" ? "Publish to catalogue" : r.status === "Hidden" ? "Show in catalogue" : "Hide from catalogue",
                  icon: Clock,
                  onClick: () => toggleHidden(r),
                },
                { label: "Delete reward", icon: CircleX, danger: true, onClick: () => setDeleting(r) },
              ]}
            />
          )}
        />
        <RewardSidebar />
      </div>

      {viewing && (
        <DetailsModal
          title={viewing.name}
          onClose={() => setViewing(null)}
          rows={[
            { label: "Category", value: viewing.category },
            { label: "Fulfilment", value: viewing.fulfilment },
            { label: "Mile price", value: `${viewing.miles.toLocaleString("en")} miles` },
            { label: "Our cost", value: money(viewing.cost) },
            { label: "Stock", value: viewing.stock ?? "Unlimited" },
            { label: "Redeemed", value: viewing.redeemed },
            { label: "Status", value: viewing.status },
          ]}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Delete reward"
          danger
          confirmLabel="Delete reward"
          body={`${deleting.name} will be removed from the catalogue. Existing redemptions are not affected.`}
          onCancel={() => setDeleting(null)}
          onConfirm={() => confirmDelete(deleting)}
        />
      )}
      {toast}
    </>
  );
}
