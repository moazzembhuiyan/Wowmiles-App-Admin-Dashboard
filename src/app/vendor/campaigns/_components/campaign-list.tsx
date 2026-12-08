"use client";

import { Pause, Play, Eye, Square, Plus, CalendarCheck } from "lucide-react";
import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  ConfirmModal,
  DataTable,
  FilterMenu,
  LinkButton,
  PageBody,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
} from "@/components/ui";
import { eur, tabOf, type Campaign, type CampaignTab } from "./campaigns";
import { useCampaignActions } from "./use-campaign-actions";
import { CampaignStatusPill } from "./campaign-status";

const TABS: CampaignTab[] = ["All", "Running", "Scheduled", "Ended"];
const FILTER_ALL = "All services";

type Pending = { kind: "pause" | "end"; campaign: Campaign };

const spentLabel = (c: Campaign) =>
  c.spent === 0 ? (c.budget === null ? "—" : eur(0)) : `${eur(c.spent)} · ${Math.round((c.spent / (c.budget ?? c.spent)) * 100)}%`;

const columns: Column<Campaign>[] = [
  { header: "Campaign", cell: (c) => <PrimaryCell title={c.name} sub={c.timing} href={`/vendor/campaigns/${c.id}`} />, className: "min-w-[240px]" },
  { header: "Applies to", cell: (c) => c.appliesTo, className: "text-ink-tertiary" },
  { header: "Multiplier", cell: (c) => c.multiplier, className: "font-medium" },
  { header: "Budget", cell: (c) => (c.budget === null ? "None set" : eur(c.budget)), className: "text-ink-tertiary" },
  { header: "Spent", cell: spentLabel, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Status", cell: (c) => <CampaignStatusPill status={c.status} /> },
];

export function CampaignList({ campaigns: rows, eventId }: { campaigns: Campaign[]; eventId: string | null }) {
  const { endCampaign, pauseCampaign, resumeCampaign } = useCampaignActions();
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [tab, setTab] = useState<CampaignTab>("All");
  const [service, setService] = useState(FILTER_ALL);
  const [page, setPage] = useState(1);
  const [pending, setPending] = useState<Pending | null>(null);

  const serviceOptions = useMemo(() => [FILTER_ALL, ...new Set(rows.map((c) => c.appliesTo))], [rows]);

  const tabs = TABS.map((t) => ({
    key: t,
    label: t,
    count: t === "All" ? rows.length : rows.filter((c) => tabOf[c.status] === t).length,
  }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (c) =>
        (tab === "All" || tabOf[c.status] === tab) &&
        (service === FILTER_ALL || c.appliesTo === service) &&
        (!q || [c.name, c.appliesTo, c.status].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, tab, service, search]);

  const act = (call: () => Promise<{ ok: boolean; error?: string }>, message: string) =>
    startTransition(async () => {
      const result = await call();
      if (result.ok) {
        show(message);
        router.refresh();
      } else show(result.error ?? "Something went wrong");
    });

  function menuFor(c: Campaign): MenuItem[] {
    const items: MenuItem[] = [{ label: "View campaign", icon: Eye, href: `/vendor/campaigns/${c.id}` }];
    if (c.status === "Running") items.push({ label: "Pause campaign", icon: Pause, onClick: () => setPending({ kind: "pause", campaign: c }) });
    if (c.status === "Paused" && !c.pausedByAdmin) {
      items.push({ label: "Resume campaign", icon: Play, onClick: () => act(() => resumeCampaign(c.id), `${c.name} resumed.`) });
    }
    if (["Running", "Paused", "Scheduled"].includes(c.status)) {
      items.push({ label: "End campaign", icon: Square, danger: true, onClick: () => setPending({ kind: "end", campaign: c }) });
    }
    return items;
  }

  function confirm() {
    if (!pending) return;
    const { kind, campaign } = pending;
    if (kind === "pause") act(() => pauseCampaign(campaign.id), `${campaign.name} paused.`);
    else act(() => endCampaign(campaign.id), `${campaign.name} ended.`);
    setPending(null);
  }

  return (
    <>
      <PageMeta
        title="Campaigns"
        subtitle="Pay extra miles for a while to push the bookings you want"
        actions={
          <>
            {eventId && (
              <LinkButton href={`/vendor/campaigns/${eventId}/check-in`} variant="secondary">
                <CalendarCheck size={16} /> <span className="hidden sm:inline">Event check-in</span>
              </LinkButton>
            )}
            <LinkButton href="/vendor/campaigns/new">
              <Plus size={16} /> <span className="hidden sm:inline">New campaign</span>
            </LinkButton>
          </>
        }
      />
      <PageBody className="gap-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs
            tabs={tabs}
            value={tab}
            label="Campaign status"
            onChange={(key) => {
              setTab(key as CampaignTab);
              setPage(1);
            }}
          />
          <FilterMenu
            heading="Applies to"
            options={serviceOptions}
            value={service}
            onChange={(v) => {
              setService(v);
              setPage(1);
            }}
          />
        </div>
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(c) => c.id}
          empty="No matching campaigns"
          noun="campaigns"
          paging={{ page, onChange: setPage }}
          actions={(c) => (
            <RowActions viewHref={`/vendor/campaigns/${c.id}`} viewLabel={`View ${c.name}`} menuLabel={`Actions for ${c.name}`} items={menuFor(c)} />
          )}
        />
      </PageBody>

      {pending && (
        <ConfirmModal
          danger
          title={pending.kind === "pause" ? "Pause campaign?" : "End campaign?"}
          body={
            pending.kind === "pause"
              ? `${pending.campaign.name} stops paying extra miles straight away. Bookings keep earning the normal rate.`
              : `${pending.campaign.name} stops for good. Reservations already submitted keep the multiplier they locked.`
          }
          confirmLabel={pending.kind === "pause" ? "Pause campaign" : "End campaign"}
          onCancel={() => setPending(null)}
          onConfirm={confirm}
        />
      )}
      {toast}
    </>
  );
}
