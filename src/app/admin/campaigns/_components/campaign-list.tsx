"use client";

import { CircleX, Eye, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
import { useUrlParams } from "@/lib/use-url-params";
import {
  ConfirmModal,
  DataTable,
  FilterMenu,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import { useCampaignActions } from "./actions";
import {
  CAMPAIGN_TABS,
  campaignTypes,
  type Campaign,
  type CampaignStatus,
  type CampaignTab,
} from "./types";

const ALL_TYPES = campaignTypes[0];

const statusTone: Record<CampaignStatus, PillTone> = {
  Live: "success",
  Scheduled: "neutral",
  Blocked: "error",
  Ended: "neutral",
};

/** Blocked campaigns are supplier-published and reviewed on their own page. */
const campaignHref = (c: Campaign) =>
  c.status === "Blocked" ? `/admin/campaigns/supplier/${c.id}` : `/admin/campaigns/${c.id}`;

const columns: Column<Campaign>[] = [
  {
    header: "Campaign",
    cell: (c) => (
      <PrimaryCell
        title={c.name}
        sub={c.publisher === "Beverly" ? "Run by Beverly" : `Published by ${c.publisher}`}
      />
    ),
  },
  { header: "Type", className: "text-ink-tertiary", cell: (c) => c.type },
  { header: "Applies to", className: "text-ink-tertiary", cell: (c) => c.appliesTo },
  { header: "Period", className: "text-ink-tertiary", cell: (c) => c.period },
  {
    header: "Budget",
    className: "text-ink-tertiary",
    cell: (c) => (c.budget === null ? "None set" : `€${c.budget.toLocaleString("en")}`),
  },
  { header: "Status", cell: (c) => <Pill tone={statusTone[c.status]}>{c.status}</Pill> },
];

type Props = { campaigns: Campaign[]; counts: Record<CampaignTab, number>; tab: CampaignTab; type?: string };

export function CampaignList({ campaigns: seed, counts, tab, type: typeParam }: Props) {
  const router = useRouter();
  const { hrefWith, set } = useUrlParams();
  const { endCampaign } = useCampaignActions();
  const [items, setItems] = useSyncedState<Campaign[]>(seed);
  const type = campaignTypes.find((t) => t === typeParam) ?? ALL_TYPES;
  const [ending, setEnding] = useState<Campaign | null>(null);
  const { toast, show } = useToast();

  const tabs = CAMPAIGN_TABS.map((key) => ({
    key,
    label: key[0].toUpperCase() + key.slice(1),
    count: counts[key],
    href: hrefWith({ tab: key }),
  }));

  const menuFor = (c: Campaign): MenuItem[] => [
    { label: "View details", icon: Eye, href: campaignHref(c) },
    { label: "Edit terms", icon: Settings, onClick: () => router.push("/admin/campaigns/new") },
    ...(c.canEnd
      ? [{ label: "End campaign", icon: CircleX, danger: true, onClick: () => setEnding(c) }]
      : []),
  ];

  const confirmEnd = async (c: Campaign) => {
    const res = await endCampaign(c.id, "Ended by an administrator");
    setEnding(null);
    if (!res.ok) return show(res.error);
    setItems((list) => list.map((x) => (x.id === c.id ? { ...x, status: "Ended" } : x)));
    show(`${c.name} ended.`);
  };

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          tabs={tabs}
          value={tab}
        />
        <FilterMenu
          label={type === ALL_TYPES ? "Filter" : type}
          heading="Campaign type"
          options={campaignTypes}
          value={type}
          onChange={(next) => set({ type: next === ALL_TYPES ? undefined : next })}
        />
      </div>

      {tab === "blocked" && (
        <p className="text-[14px] leading-5 text-ink-tertiary">
          Blocked means not running: drafts and campaigns waiting for review have not started, so there is nothing to end. Only paused campaigns can be ended from the row menu.
        </p>
      )}
      <DataTable
        columns={columns}
        rows={items.filter((c) => c.status.toLowerCase() === tab)}
        rowKey={(c) => c.id}
        empty={`No ${tab} campaigns match.`}
        actions={(c) => (
          <RowActions
            viewLabel={`View ${c.name}`}
            viewHref={campaignHref(c)}
            menuLabel={`More actions for ${c.name}`}
            items={menuFor(c)}
          />
        )}
      />

      {ending && (
        <ConfirmModal
          title="End campaign"
          danger
          confirmLabel="End campaign"
          body={`${ending.name} stops issuing extra miles immediately. Bookings keep earning at the normal rate and agents are not notified.`}
          onCancel={() => setEnding(null)}
          onConfirm={() => confirmEnd(ending)}
        />
      )}
      {toast}
    </>
  );
}
