"use client";

import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  DataTable,
  FilterMenu,
  PageBody,
  PaginationBar,
  Pill,
  PillTabs,
  RowActions,
  paginate,
  type Column,
} from "@/components/ui";
import type { AuditCategory, AuditEntry } from "@/features/admin/audit/types";

type Tab = "All" | AuditCategory;

const PAGE_SIZE = 6;
const tabKeys: Tab[] = ["All", "Loyalty", "Finance", "Accounts"];

const muted = (text: string) => <span className="text-ink-tertiary">{text}</span>;

const columns: Column<AuditEntry>[] = [
  { header: "When", className: "whitespace-nowrap text-[16px] font-medium", cell: (x) => x.when },
  { header: "Who", cell: (x) => muted(x.who) },
  { header: "Action", cell: (x) => muted(x.action) },
  { header: "Record", cell: (x) => muted(x.record) },
  { header: "Change", cell: (x) => <Pill tone={x.tone}>{x.change}</Pill> },
];

export function AuditLogView({ auditEntries, auditTotals }: { auditEntries: AuditEntry[]; auditTotals: Record<Tab, number> }) {
  const tabs = tabKeys.map((key) => ({ key, label: key, count: auditTotals[key].toLocaleString() }));
  const people = useMemo(() => ["Everyone", ...Array.from(new Set(auditEntries.map((x) => x.who)))], [auditEntries]);
  const [tab, setTab] = useState<Tab>("All");
  const [who, setWho] = useState("Everyone");
  const [page, setPage] = useState(1);
  const { search } = useGlobalSearch();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditEntries.filter(
      (x) =>
        (tab === "All" || x.category === tab) &&
        (who === "Everyone" || x.who === who) &&
        (!q || [x.who, x.action, x.record, x.change, x.when].some((v) => v.toLowerCase().includes(q))),
    );
  }, [auditEntries, tab, who, search]);

  const paged = paginate(filtered, page, PAGE_SIZE);
  const unfiltered = who === "Everyone" && !search.trim();
  const summary = unfiltered
    ? `Showing ${paged.items.length} of ${auditTotals[tab].toLocaleString()} entries`
    : `${filtered.length} matching entries`;

  return (
    <>
      <PageMeta title="Audit log" subtitle="Every change to a balance, a rate or an account" />
      <PageBody className="!pt-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs
            label="Audit categories"
            tabs={tabs}
            value={tab}
            onChange={(key) => {
              setTab(key as Tab);
              setPage(1);
            }}
          />
          <FilterMenu
            heading="Changed by"
            options={people}
            value={who}
            onChange={(v) => {
              setWho(v);
              setPage(1);
            }}
          />
        </div>

        <DataTable
          columns={columns}
          rows={paged.items}
          rowKey={(x) => x.id}
          empty="No matching entries"
          actions={(x) => <RowActions viewHref={`/audit-log/${x.id}`} viewLabel={`View entry ${x.id}`} />}
          footer={<PaginationBar summary={summary} page={paged.page} pages={paged.pages} onChange={setPage} />}
        />
      </PageBody>
    </>
  );
}
