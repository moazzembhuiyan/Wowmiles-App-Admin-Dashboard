"use client";

import { useAdminRole } from "@/hooks/can";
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
  useToast,
  type Column,
} from "@/components/ui";
import { cn } from "@/lib/cn";
import { useAppSelector } from "@/redux/hooks";
import { selectToken } from "@/redux/features/authSlice";
import { downloadReportCsv } from "./export-csv";
import { reportSlug, reportSubtitles, reportTabs, type ReportsData, type ReportTab } from "./types";

const PAGE_SIZE = 6;
type Row = { row: Record<string, string>; key: string };

const reportTabItems = reportTabs.map((label) => ({ label }));

export function ReportsView({ kpis: reportKpis, tables: reportTables }: ReportsData) {
  const [tab, setTab] = useState<ReportTab>("Agencies");
  const [page, setPage] = useState(1);
  const { search } = useGlobalSearch();
  const role = useAdminRole();
  const canExport = role === "administrator" || role === "finance";
  const token = useAppSelector(selectToken);
  const { toast, show } = useToast();
  const [exporting, setExporting] = useState(false);

  const exportCsv = async () => {
    setExporting(true);
    const failure = await downloadReportCsv(reportSlug[tab], token);
    setExporting(false);
    if (failure) show(failure);
  };
  const table = reportTables[tab];

  // Report rows can repeat exactly (two vendors with the same name and figures), so each row gets a
  // key from its tab and position; keys built from the values collided and left stale rows on tab switch.
  const keyed = useMemo(() => table.rows.map((r, i) => ({ row: r, key: `${tab}:${i}` })), [table, tab]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return keyed;
    return keyed.filter(({ row }) => Object.values(row).some((v) => v.toLowerCase().includes(q)));
  }, [keyed, search]);

  const paged = paginate(filtered, page, PAGE_SIZE);
  const summary =
    filtered.length !== keyed.length
      ? `${filtered.length} matching ${table.noun}`
      : `Showing ${paged.items.length} of ${table.total} ${table.noun}`;

  const columns: Column<Row>[] = table.columns.map((c) => ({
    header: c.label,
    cell: (r) =>
      c.primary ? (
        <PrimaryCell title={r.row[c.key]} sub={table.subKey ? r.row[table.subKey] : undefined} />
      ) : (
        <span className={cn(c.strong ? "font-semibold text-ink" : "text-ink-tertiary")}>{r.row[c.key]}</span>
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
          <button
            type="button"
            className={buttonClass({ variant: "secondary", className: "hidden sm:inline-flex" })}
            onClick={exportCsv}
            disabled={exporting}
          >
            <Download size={16} /> Export CSV
          </button>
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
          rowKey={(r) => r.key}
          empty={`No matching ${table.noun}`}
          footer={<PaginationBar summary={summary} page={paged.page} pages={paged.pages} onChange={setPage} />}
        />
      </PageBody>
      {toast}
    </>
  );
}
