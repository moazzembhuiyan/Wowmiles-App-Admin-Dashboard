"use client";

import { Download, MessageCircleQuestion, Receipt } from "lucide-react";
import { useMemo, useState } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";
import { DataTable, FilterMenu, PillTabs, PrimaryCell, RowActions, useToast, type Column } from "@/components/ui";
import { formatEuro, formatNumber } from "../data/numbers";
import { statementYears, type Statement } from "../data/statements";
import { StatementStatusPill } from "./statement-status-pill";

type Tab = "all" | "open" | "paid" | "disputed";

const TAB_RULES: { key: Tab; label: string; match: (s: Statement) => boolean }[] = [
  { key: "all", label: "All", match: () => true },
  { key: "open", label: "Open", match: (s) => s.status === "running" || s.status === "due" },
  { key: "paid", label: "Paid", match: (s) => s.status === "paid" },
  { key: "disputed", label: "Disputed", match: (s) => s.status === "query" },
];

const columns: Column<Statement>[] = [
  {
    header: "Period",
    cell: (s) => (
      <PrimaryCell
        title={s.period}
        sub={s.status === "running" ? `${s.range.slice(0, -5)} · running` : s.reference}
        href={`/vendor/commissions/${s.id}`}
      />
    ),
  },
  { header: "Tracked sales", cell: (s) => <span className="text-ink-tertiary">{formatEuro(s.sales)}</span> },
  { header: "Commission", cell: (s) => <span className="text-ink-tertiary">{formatEuro(s.commission)}</span> },
  { header: "Miles funded", cell: (s) => <span className="text-ink-tertiary">{formatNumber(s.miles)}</span> },
  { header: "Due", cell: (s) => <span className="text-ink-tertiary">{s.dueDate}</span> },
  { header: "Status", cell: (s) => <StatementStatusPill status={s.status} /> },
];

/** Monthly commission statements with status tabs, year filter, search and paging. */
export function CommissionsList({ statements }: { statements: Statement[] }) {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [tab, setTab] = useState<Tab>("all");
  const years = useMemo(() => statementYears(statements), [statements]);
  const tabs = TAB_RULES.map(({ key, label, match }) => ({ key, label, count: statements.filter(match).length }));
  const [year, setYear] = useState(years[0]);
  const [page, setPage] = useState(1);

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase();
    const rule = TAB_RULES.find((t) => t.key === tab);
    return statements.filter(
      (s) =>
        rule?.match(s) &&
        (year === years[0] || s.period.endsWith(year)) &&
        (!q || `${s.period} ${s.reference}`.toLowerCase().includes(q)),
    );
  }, [statements, search, tab, year, years]);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <PillTabs
          label="Statement status"
          tabs={tabs}
          value={tab}
          onChange={(key) => {
            setTab(key as Tab);
            setPage(1);
          }}
        />
        <FilterMenu
          heading="Year"
          options={years}
          value={year}
          onChange={(value) => {
            setYear(value);
            setPage(1);
          }}
        />
      </div>
      <DataTable
        columns={columns}
        rows={rows}
        rowKey={(s) => s.id}
        empty="No statements match these filters"
        paging={{ page, onChange: setPage }}
        summary={(shown, total) => `Showing ${shown} of ${total} periods`}
        actions={(s) => (
          <RowActions
            viewHref={`/vendor/commissions/${s.id}`}
            viewLabel={`View ${s.period} statement`}
            menuLabel={`Actions for ${s.period}`}
            items={[
              { label: "View statement", icon: Receipt, href: `/vendor/commissions/${s.id}` },
              {
                label: "Download PDF",
                icon: Download,
                onClick: () => show(`Statement ${s.reference} downloaded`),
              },
              ...(s.status === "running"
                ? []
                : [{ label: "Raise a query", icon: MessageCircleQuestion, href: `/vendor/commissions/${s.id}/query` }]),
            ]}
          />
        )}
      />
      {toast}
    </>
  );
}
