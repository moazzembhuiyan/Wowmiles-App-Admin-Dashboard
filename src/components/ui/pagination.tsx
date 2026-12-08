import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

/** Slices `items` for a 1-based `page`, clamping the page into range. */
export function paginate<T>(items: T[], page: number, pageSize: number) {
  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(Math.max(1, page), pages);
  return { items: items.slice((current - 1) * pageSize, current * pageSize), page: current, pages };
}

const pageButton = "flex size-[30px] items-center justify-center rounded-lg border text-[12px] font-semibold";

/** Numbered pager with previous/next. Renders nothing for a single page. */
export function Pagination({
  page,
  pages,
  onChange,
}: {
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  if (pages <= 1) return null;
  const arrow = cn(pageButton, "border-hairline bg-surface text-ink-tertiary hover:bg-surface-alt disabled:opacity-40");
  return (
    <nav aria-label="Pagination" className="flex items-center gap-1.5">
      <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => onChange(page - 1)} className={arrow}>
        <ChevronLeft size={14} />
      </button>
      {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
        <button
          key={n}
          type="button"
          aria-current={n === page ? "page" : undefined}
          onClick={() => onChange(n)}
          className={cn(
            pageButton,
            n === page ? "border-brand bg-brand text-white" : "border-hairline bg-surface text-ink hover:bg-surface-alt",
          )}
        >
          {n}
        </button>
      ))}
      <button type="button" aria-label="Next page" disabled={page >= pages} onClick={() => onChange(page + 1)} className={arrow}>
        <ChevronRight size={14} />
      </button>
    </nav>
  );
}

/** Table/list footer: a summary on the left and the pager on the right. */
export function PaginationBar({
  summary,
  page,
  pages,
  onChange,
}: {
  summary: ReactNode;
  page: number;
  pages: number;
  onChange: (page: number) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-surface-alt px-5 py-3.5">
      <p className="text-[14px] leading-5 text-ink-tertiary">{summary}</p>
      <Pagination page={page} pages={pages} onChange={onChange} />
    </div>
  );
}
