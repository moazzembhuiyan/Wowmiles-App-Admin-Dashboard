"use client";

import { Handshake, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, FilterMenu, PillTabs, PrimaryCell, RowActions, useToast, type Column } from "@/components/ui";
import { agencyTier, eur, type Agency, type AgencyActivity } from "../types";
import { ActivityPill } from "./activity-pill";
import { IntroduceDialog } from "./introduce-dialog";

type Tab = "all" | AgencyActivity;

const TAB_LABELS: { key: Tab; label: string }[] = [
  { key: "all", label: "All" },
  { key: "Active", label: "Selling you" },
  { key: "Lapsed", label: "Lapsed" },
  { key: "Never sold", label: "Never sold" },
];

const muted = (text: string) => <span className="text-ink-tertiary">{text}</span>;

const columns: Column<Agency>[] = [
  { header: "Agency", cell: (a) => <PrimaryCell title={a.name} sub={agencyTier(a)} href={`/vendor/network/${a.id}`} /> },
  { header: "Country", cell: (a) => muted(a.country) },
  { header: "Reservations", cell: (a) => muted(String(a.reservations)) },
  { header: "Tracked value", cell: (a) => muted(a.value ? eur(a.value) : "—") },
  { header: "Last booking", cell: (a) => muted(a.lastBooking) },
  { header: "Activity", cell: (a) => <ActivityPill activity={a.activity} /> },
];

/** Agencies in the vendor's network, filterable by activity and country. */
export function NetworkList({ agencies }: { agencies: Agency[] }) {
  const agencyCountries = useMemo(() => ["All countries", ...Array.from(new Set(agencies.map((a) => a.country))).sort()], [agencies]);
  const tabs = TAB_LABELS.map((t) => ({
    ...t,
    count: t.key === "all" ? agencies.length : agencies.filter((a) => a.activity === t.key).length,
  }));
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [tab, setTab] = useState<Tab>("all");
  const [country, setCountry] = useState(agencyCountries[0]);
  const [page, setPage] = useState(1);
  const [introducing, setIntroducing] = useState<Agency | null>(null);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return agencies.filter(
      (a) =>
        (tab === "all" || a.activity === tab) &&
        (country === agencyCountries[0] || a.country === country) &&
        (!q || `${a.name} ${a.country}`.toLowerCase().includes(q)),
    );
  }, [agencies, agencyCountries, search, tab, country]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Agency activity"
          tabs={tabs}
          value={tab}
          onChange={(key) => {
            setTab(key as Tab);
            setPage(1);
          }}
        />
        <FilterMenu
          heading="Country"
          options={agencyCountries}
          value={country}
          onChange={(value) => {
            setCountry(value);
            setPage(1);
          }}
        />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(a) => a.id}
        empty="No agencies match these filters"
        paging={{ page, onChange: setPage }}
        noun="agencies"
        actions={(a) => (
          <RowActions
            viewHref={`/vendor/network/${a.id}`}
            viewLabel={`View ${a.name}`}
            menuLabel={`Actions for ${a.name}`}
            items={[
              { label: "View agency", icon: Users, href: `/vendor/network/${a.id}` },
              { label: "Ask Beverly to introduce us", icon: Handshake, onClick: () => setIntroducing(a) },
            ]}
          />
        )}
      />
      {introducing && (
        <IntroduceDialog
          agency={introducing}
          onClose={() => setIntroducing(null)}
          onSent={(message) => {
            setIntroducing(null);
            show(message);
          }}
        />
      )}
      {toast}
    </>
  );
}
