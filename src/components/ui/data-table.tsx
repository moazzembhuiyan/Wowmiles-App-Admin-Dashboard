import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";
import { Card } from "./card";
import { Eyebrow } from "./eyebrow";
import { paginate, PaginationBar } from "./pagination";
import { tdClass, thClass } from "./table";

export type Column<T> = {
  /** Header text; also the column key, so keep it unique. */
  header: string;
  cell: (row: T) => ReactNode;
  className?: string;
  width?: string;
};

type Paging = { page: number; onChange: (page: number) => void; pageSize?: number };

type DataTableProps<T> = {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  /** Trailing cell per row, usually `<RowActions />`. */
  actions?: (row: T) => ReactNode;
  /** Empty-state title; shown instead of rows. */
  empty?: string;
  /** Slices `rows` itself and renders the pagination footer. */
  paging?: Paging;
  /** Footer summary, e.g. "agencies" -> "Showing 6 of 24 agencies". Ignored if `summary` is set. */
  noun?: string;
  summary?: (shown: number, total: number) => ReactNode;
  /** Fully custom footer for pre-sliced rows (e.g. a `PaginationBar`). */
  footer?: ReactNode;
};

/**
 * Real table from md up; below md each row becomes a card (first column is the
 * title, the others are label/value pairs, actions sit top-right).
 */
export function DataTable<T>({
  columns,
  rows,
  rowKey,
  actions,
  empty = "No matching results",
  paging,
  noun = "results",
  summary,
  footer,
}: DataTableProps<T>) {
  const paged = paging ? paginate(rows, paging.page, paging.pageSize ?? 6) : null;
  const visible = paged ? paged.items : rows;
  const [first, ...rest] = columns;

  const footerNode =
    footer ??
    (paging && paged && (
      <PaginationBar
        summary={summary ? summary(visible.length, rows.length) : `Showing ${visible.length} of ${rows.length} ${noun}`}
        page={paged.page}
        pages={paged.pages}
        onChange={paging.onChange}
      />
    ));

  return (
    <Card>
      {visible.length === 0 ? (
        <div className="px-5 py-14 text-center">
          <p className="text-[14px] font-semibold text-ink-tertiary">{empty}</p>
          <p className="mt-1 text-[12px] text-ink-tertiary">Try a different search or filter.</p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] border-collapse">
              <thead className="bg-surface-alt">
                <tr>
                  {columns.map((c) => (
                    <th key={c.header} className={cn(thClass, "py-[15px]")} style={{ width: c.width }}>
                      {c.header}
                    </th>
                  ))}
                  {actions && (
                    <th className="w-24 px-5">
                      <span className="sr-only">Actions</span>
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {visible.map((row) => (
                  <tr key={rowKey(row)} className="border-t border-hairline transition-colors hover:bg-surface-alt/60">
                    {columns.map((c) => (
                      <td key={c.header} className={cn(tdClass, "py-4 align-middle", c.className)}>
                        {c.cell(row)}
                      </td>
                    ))}
                    {actions && <td className={cn(tdClass, "py-4 align-middle")}>{actions(row)}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="md:hidden">
            {visible.map((row) => (
              <li key={rowKey(row)} className="flex flex-col gap-3 border-t border-hairline p-4 first:border-t-0">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">{first.cell(row)}</div>
                  {actions && <div className="shrink-0">{actions(row)}</div>}
                </div>
                {rest.length > 0 && (
                  <dl className="grid grid-cols-2 gap-x-4 gap-y-3">
                    {rest.map((c) => (
                      <div key={c.header} className="min-w-0">
                        <dt>
                          <Eyebrow>{c.header}</Eyebrow>
                        </dt>
                        <dd className="mt-0.5 text-[14px] leading-5 text-ink">{c.cell(row)}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      {footerNode}
    </Card>
  );
}

/** Title with a secondary line; the usual first column. Links when `href` is set. */
export function PrimaryCell({ title, sub, href }: { title: string; sub?: string; href?: string }) {
  const titleClass = "block truncate text-[16px] font-medium leading-6 text-ink";
  return (
    <div className="min-w-0">
      {href ? (
        <Link href={href} className={cn(titleClass, "hover:text-brand")}>
          {title}
        </Link>
      ) : (
        <p className={titleClass}>{title}</p>
      )}
      {sub && <p className="truncate text-[14px] leading-5 text-ink-tertiary">{sub}</p>}
    </div>
  );
}
