"use client";

import { CircleX, Eye, Settings } from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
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
import { endCampaign } from "@/features/admin/campaigns/actions";
import {
  campaignStatuses,
  campaignTypes,
  type Campaign,
  type CampaignStatus,
} from "@/features/admin/campaigns/types";

const PAGE_SIZE = 6;
const ALL_TYPES = campaignTypes[0];

const statusTone: Record<CampaignStatus, PillTone> = {
  Live: "success",
  Scheduled: "neutral",
  Blocked: "error",
  Ended: "neutral",
};

/** Blocked campaigns are supplier-published and reviewed on their own page. */
const campaignHref = (c: Campaign) =>
  c.status === "Blocked" ? `/campaigns/supplier/${c.id}` : `/campaigns/${c.id}`;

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

export function CampaignList({ campaigns: seed }: { campaigns: Campaign[] }) {
  const router = useRouter();
  const { search } = useGlobalSearch();
  const [items, setItems] = useState<Campaign[]>(seed);
  const [tab, setTab] = useState<CampaignStatus>("Live");
  const [type, setType] = useState(ALL_TYPES);
  const [page, setPage] = useState(1);
  const [ending, setEnding] = useState<Campaign | null>(null);
  const { toast, show } = useToast();

  const tabs = campaignStatuses.map((status) => ({
    key: status,
    label: status,
    count: items.filter((c) => c.status === status).length,
  }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return items.filter(
      (c) =>
        c.status === tab &&
        (type === ALL_TYPES || c.type === type) &&
        (!q || `${c.name} ${c.publisher} ${c.appliesTo} ${c.type}`.toLowerCase().includes(q)),
    );
  }, [items, tab, type, search]);

  const menuFor = (c: Campaign): MenuItem[] => [
    { label: "View details", icon: Eye, href: campaignHref(c) },
    { label: "Edit terms", icon: Settings, onClick: () => router.push("/campaigns/new") },
    ...(c.status !== "Ended"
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
          onChange={(key) => {
            setTab(key as CampaignStatus);
            setPage(1);
          }}
        />
        <FilterMenu
          label={type === ALL_TYPES ? "Filter" : type}
          heading="Campaign type"
          options={campaignTypes}
          value={type}
          onChange={(next) => {
            setType(next);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={filtered}
        rowKey={(c) => c.id}
        empty={`No ${tab.toLowerCase()} campaigns match.`}
        noun="campaigns"
        paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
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
