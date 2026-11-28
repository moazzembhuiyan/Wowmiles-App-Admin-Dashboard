"use client";

import { useAdminRole } from "@/features/auth/can";
import { useMemo, useState } from "react";
import { Download } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  buttonClass,
  DataTable,
  PageBody,
  PaginationBar,
  PrimaryCell,
  Segmented,
  StatCard,
  paginate,
  type Column,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { reportSlug, reportSubtitles, reportTabs, type ReportsData, type ReportTab } from "@/features/admin/reports/types";

const PAGE_SIZE = 6;
type Row = Record<string, string>;

const reportTabItems = reportTabs.map((label) => ({ label }));

export function ReportsView({ kpis: reportKpis, tables: reportTables }: ReportsData) {
  const [tab, setTab] = useState<ReportTab>("Agencies");
  const [page, setPage] = useState(1);
  const { search } = useGlobalSearch();
  const role = useAdminRole();
  const canExport = role === "administrator" || role === "finance";
  const table = reportTables[tab];

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return table.rows;
    return table.rows.filter((r) => Object.values(r).some((v) => v.toLowerCase().includes(q)));
  }, [table, search]);

  const paged = paginate(filtered, page, PAGE_SIZE);
  const summary =
    filtered.length !== table.rows.length
      ? `${filtered.length} matching ${table.noun}`
      : `Showing ${paged.items.length} of ${table.total} ${table.noun}`;

  const columns: Column<Row>[] = table.columns.map((c) => ({
    header: c.label,
    cell: (r) =>
      c.primary ? (
        <PrimaryCell title={r[c.key]} sub={table.subKey ? r[table.subKey] : undefined} />
      ) : (
        <span className={cn(c.strong ? "font-semibold text-ink" : "text-ink-tertiary")}>{r[c.key]}</span>
      ),
  }));

  const selectTab = (next: ReportTab) => {
    setTab(next);
    setPage(1);
  };

  return (
    <>
      <PageMeta
        title="Reports"
        subtitle={reportSubtitles[tab]}
        actions={
          canExport && (
          <a className={buttonClass({ variant: "secondary", className: "hidden sm:inline-flex" })} href={`/reports/export?report=${reportSlug[tab]}`} download>
            <Download size={16} /> Export CSV
          </a>
          )
        }
      />
      <PageBody>
        <Segmented items={reportTabItems} value={tab} onChange={selectTab} />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {reportKpis[tab].map((k) => (
            <StatCard key={k.label} label={k.label} value={k.value} sub={k.note} />
          ))}
        </div>

        <DataTable
          columns={columns}
          rows={paged.items}
          rowKey={(r) => Object.values(r).join("|")}
          empty={`No matching ${table.noun}`}
          footer={<PaginationBar summary={summary} page={paged.page} pages={paged.pages} onChange={setPage} />}
        />
      </PageBody>
    </>
  );
}
