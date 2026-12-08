"use client";

import { Check, Clock, Eye, History } from "lucide-react";
import { useMemo, useState } from "react";
import { useUrlParams } from "@/lib/use-url-params";
import { useSyncedState } from "@/lib/use-synced-state";
import { PageMeta } from "@/components/layout/page-meta";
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
} from "@/app/admin/agencies/_components/consultant-types";
import { useAgencyActions } from "@/app/admin/agencies/_components/actions";
import { AgencySwitch } from "@/app/admin/agencies/_components/agency-switch";
import { SuspendConsultantDialog } from "./suspend-consultant-dialog";

const ALL_TIERS = "All tiers";
const tierFilters = [ALL_TIERS, "Silver", "Gold", "Platinum"];

type Props = { initialConsultants: Consultant[]; counts: Record<ConsultantBucket, number>; tab: ConsultantBucket; tier?: string };

export function ConsultantDirectory({ initialConsultants, counts: serverCounts, tab, tier }: Props) {
  const [list, setList] = useSyncedState(initialConsultants);
  const { hrefWith, set } = useUrlParams();
  const [suspending, setSuspending] = useState<Consultant | null>(null);
  const { toast, show } = useToast();
  const { reinstateConsultant, suspendConsultant } = useAgencyActions();

  // Tab, tier and search are applied by the server; the counts follow local status changes until the next refresh.
  const counts = useMemo(() => {
    const tally = { pending: 0, active: 0, rejected: 0 };
    list.forEach((c) => tally[consultantBucket(c.status)]++);
    const base = { pending: 0, active: 0, rejected: 0 };
    initialConsultants.forEach((c) => base[consultantBucket(c.status)]++);
    return Object.fromEntries(
      consultantTabs.map((t) => [t.key, (serverCounts[t.key] + tally[t.key] - base[t.key]).toLocaleString("en")]),
    ) as Record<ConsultantBucket, string>;
  }, [list, initialConsultants, serverCounts]);

  const rows = useMemo(() => list.filter((c) => consultantBucket(c.status) === tab), [list, tab]);

  const update = async (c: Consultant, status: Consultant["status"], message: string, call: () => Promise<{ ok: boolean; error?: string }>) => {
    const res = await call();
    if (!res.ok) return show(res.error ?? "Could not save this change.");
    setList((l) => l.map((x) => (x.id === c.id ? { ...x, status } : x)));
    show(message);
  };

  const columns: Column<Consultant>[] = [
    { header: "Consultant", cell: (c) => <PrimaryCell title={c.name} sub={c.email} href={`/admin/agencies/consultants/${c.id}`} /> },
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
          tabs={consultantTabs.map((t) => ({ key: t.key, label: t.label, count: counts[t.key], href: hrefWith({ tab: t.key }) }))}
        />
        <FilterMenu
          heading="Tier"
          options={tierFilters}
          value={tierFilters.find((t) => t.toLowerCase() === tier) ?? ALL_TIERS}
          onChange={(v) => set({ tier: v === ALL_TIERS ? undefined : v.toLowerCase() })}
        />
      </div>

      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(c) => c.id}
        empty="No consultants in this view."
        actions={(c) => (
          <RowActions
            viewHref={`/admin/agencies/consultants/${c.id}`}
            viewLabel={`View ${c.name}`}
            menuLabel={`More actions for ${c.name}`}
            items={[
              { label: "View details", icon: Eye, href: `/admin/agencies/consultants/${c.id}` },
              { label: "View ledger", icon: History, href: `/admin/loyalty/${c.id}` },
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
