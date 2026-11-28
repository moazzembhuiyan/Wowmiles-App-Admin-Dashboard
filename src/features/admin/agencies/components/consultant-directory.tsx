"use client";

import { Check, Clock, Eye, History } from "lucide-react";
import { useMemo, useState } from "react";
import { useSyncedState } from "@/lib/use-synced-state";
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
  consultantTabs,
  nf,
  type Consultant,
  type ConsultantBucket,
} from "@/features/admin/agencies/consultant-types";
import { reinstateConsultant, suspendConsultant } from "@/features/admin/agencies/actions";
import { AgencySwitch } from "./agency-switch";
import { SuspendConsultantDialog } from "./suspend-consultant-dialog";

const tierFilters = ["All tiers", "Silver", "Gold", "Platinum"];

export function ConsultantDirectory({ initialConsultants }: { initialConsultants: Consultant[] }) {
  const [list, setList] = useSyncedState(initialConsultants);
  const [tab, setTab] = useState<ConsultantBucket>("pending");
  const [tier, setTier] = useState(tierFilters[0]);
  const [page, setPage] = useState(1);
  const [suspending, setSuspending] = useState<Consultant | null>(null);
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();

  const counts = useMemo(() => {
    const tally = { pending: 0, active: 0, rejected: 0 };
    list.forEach((c) => tally[consultantBucket(c.status)]++);
    return Object.fromEntries(consultantTabs.map((t) => [t.key, tally[t.key].toLocaleString("en")])) as Record<ConsultantBucket, string>;
  }, [list]);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    return list.filter((c) => {
      if (consultantBucket(c.status) !== tab) return false;
      if (tier !== tierFilters[0] && c.tier !== tier) return false;
      return !q || `${c.name} ${c.email} ${c.agency}`.toLowerCase().includes(q);
    });
  }, [list, tab, tier, search]);

  const update = async (c: Consultant, status: Consultant["status"], message: string, call: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await call();
    if (!res.ok) return show(res.error ?? "Could not save this change.");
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
        summary={(shown, total) => `Showing ${shown} of ${total} consultants`}
        actions={(c) => (
          <RowActions
            viewHref={`/agencies/consultants/${c.id}`}
            viewLabel={`View ${c.name}`}
            menuLabel={`More actions for ${c.name}`}
            items={[
              { label: "View details", icon: Eye, href: `/agencies/consultants/${c.id}` },
              { label: "View ledger", icon: History, href: `/loyalty/${c.id}` },
              c.status === "Suspended"
                ? { label: "Lift suspension", icon: Check, divider: true, onClick: () => update(c, "Active", `${c.name} reinstated.`, () => reinstateConsultant(c.id)) }
                : { label: "Suspend", icon: Clock, divider: true, danger: true, onClick: () => setSuspending(c) },
            ]}
          />
        )}
      />

      <SuspendConsultantDialog
        consultant={suspending}
        onClose={() => setSuspending(null)}
        onConfirm={(c, reason) => {
          setSuspending(null);
          void update(c, "Suspended", `${c.name} suspended. Reason: ${reason.toLowerCase()}.`, () => suspendConsultant(c.id, reason));
        }}
      />
      {toast}
    </PageBody>
  );
}
