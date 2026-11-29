"use client";

import { useUrlParams } from "@/lib/use-url-params";
import { PageMeta } from "@/components/layout/page-meta";
import {
  DataTable,
  FilterMenu,
  PageBody,
  Pill,
  PillTabs,
  RowActions,
  type Column,
} from "@/components/ui";
import type { AuditCategory, AuditEntry } from "@/features/admin/audit/types";

type Tab = "All" | AuditCategory;

const tabKeys: Tab[] = ["All", "Loyalty", "Finance", "Accounts"];

const muted = (text: string) => <span className="text-ink-tertiary">{text}</span>;

const columns: Column<AuditEntry>[] = [
  { header: "When", className: "whitespace-nowrap text-[16px] font-medium", cell: (x) => x.when },
  { header: "Who", cell: (x) => muted(x.who) },
  { header: "Action", cell: (x) => muted(x.action) },
  { header: "Record", cell: (x) => muted(x.record) },
  { header: "Change", cell: (x) => <Pill tone={x.tone}>{x.change}</Pill> },
];

type Person = { id: string; name: string };

export function AuditLogView({
  auditEntries,
  auditTotals,
  group,
  actor,
  people,
}: {
  auditEntries: AuditEntry[];
  auditTotals: Record<Tab, number>;
  group?: string;
  actor?: string;
  people: Person[];
}) {
  const { hrefWith, set } = useUrlParams();
  const tab = tabKeys.find((k) => k.toLowerCase() === group) ?? "All";
  const tabs = tabKeys.map((key) => ({
    key,
    label: key,
    count: auditTotals[key].toLocaleString(),
    href: hrefWith({ group: key === "All" ? undefined : key.toLowerCase() }),
  }));
  const options = ["Everyone", ...people.map((p) => p.name)];
  const selected = people.find((p) => p.id === actor)?.name ?? "Everyone";

  return (
    <>
      <PageMeta title="Audit log" subtitle="Every change to a balance, a rate or an account" />
      <PageBody className="!pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs label="Audit categories" tabs={tabs} value={tab} />
          <FilterMenu
            heading="Changed by"
            options={options}
            value={selected}
            onChange={(v) => set({ actor: people.find((p) => p.name === v)?.id })}
          />
        </div>

        <DataTable
          columns={columns}
          rows={auditEntries}
          rowKey={(x) => x.id}
          empty="No matching entries"
          actions={(x) => <RowActions viewHref={`/audit-log/${x.id}`} viewLabel={`View entry ${x.id}`} />}
        />
      </PageBody>
    </>
  );
}
