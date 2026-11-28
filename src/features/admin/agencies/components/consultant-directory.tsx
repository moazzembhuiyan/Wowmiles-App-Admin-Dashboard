"use client";

import { Check, Clock, Eye, History } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
} from "@/components/ui";
import {
  consultantBucket,
  consultants as initialConsultants,
  consultantTabs,
  nf,
  type Consultant,
  type ConsultantBucket,
} from "@/features/admin/agencies/data/consultant";
import { AgencySwitch } from "./agency-switch";
import { SuspendConsultantDialog } from "./suspend-consultant-dialog";
import { adjustedTabCounts } from "./tab-counts";

const tierFilters = ["All tiers", "Silver", "Gold", "Platinum"];

export function ConsultantDirectory() {
  const [list, setList] = useState(initialConsultants);
  const [tab, setTab] = useState<ConsultantBucket>("pending");
  const [tier, setTier] = useState(tierFilters[0]);
  const [page, setPage] = useState(1);
  const [suspending, setSuspending] = useState<Consultant | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const counts = useMemo(
    () => adjustedTabCounts(consultantTabs, list, initialConsultants, (c) => consultantBucket(c.status)),
    [list],
  );

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((c) => {
      if (consultantBucket(c.status) !== tab) return false;
      if (tier !== tierFilters[0] && c.tier !== tier) return false;
      return !q || `${c.name} ${c.email} ${c.agency}`.toLowerCase().includes(q);
    });
  }, [list, tab, tier, search]);

  const update = (c: Consultant, status: Consultant["status"], message: string) => {
    setList((l) => l.map((x) => (x.id === c.id ? { ...x, status } : x)));
    show(message);
  };

  const columns: Column<Consultant>[] = [
    { header: "Consultant", cell: (c) => <PrimaryCell title={c.name} sub={c.email} href={`/agencies/consultants/${c.id}`} /> },
    { header: "Agency", cell: (c) => c.agency },
    { header: "Tier", cell: (c) => c.tier },
    { header: "Bookings", cell: (c) => c.bookings },
    { header: "Available miles", cell: (c) => <Pill tone={c.milesTone}>{nf(c.miles)}</Pill> },
  ];

  return (
    <PageBody>
      <PageMeta title="Agencies" subtitle="Individual agents across every agency" />
      <AgencySwitch active="Consultants" />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Consultant status"
          value={tab}
          onChange={(k) => {
            setTab(k as ConsultantBucket);
            setPage(1);
          }}
          tabs={consultantTabs.map((t) => ({ key: t.key, label: t.label, count: counts[t.key] }))}
        />
        <FilterMenu
          heading="Tier"
          options={tierFilters}
          value={tier}
          onChange={(v) => {
            setTier(v);
            setPage(1);
          }}
        />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(c) => c.id}
        paging={{ page, onChange: setPage }}
        empty="No consultants match your filters."
        summary={(shown) => `Showing ${shown} of 1,284 consultants`}
        actions={(c) => (
          <RowActions
            viewHref={`/agencies/consultants/${c.id}`}
            viewLabel={`View ${c.name}`}
            menuLabel={`More actions for ${c.name}`}
            items={[
              { label: "View details", icon: Eye, href: `/agencies/consultants/${c.id}` },
              { label: "View ledger", icon: History, href: `/loyalty/${c.id}` },
              c.status === "Suspended"
                ? { label: "Lift suspension", icon: Check, divider: true, onClick: () => update(c, "Active", `${c.name} reinstated.`) }
                : { label: "Suspend", icon: Clock, divider: true, danger: true, onClick: () => setSuspending(c) },
            ]}
          />
        )}
      />

      <SuspendConsultantDialog
        consultant={suspending}
        onClose={() => setSuspending(null)}
        onConfirm={(c, reason) => {
          update(c, "Suspended", `${c.name} suspended. Reason: ${reason.toLowerCase()}.`);
          setSuspending(null);
        }}
      />
      {toast}
    </PageBody>
  );
}
