import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Card, CardHeader, Pill } from "@/components/ui";
import type { AttentionItem } from "@/features/admin/dashboard/types";

function AttentionRow({ item }: { item: AttentionItem }) {
  return (
    <Link href={item.href ?? "/"} className="flex cursor-pointer items-center gap-4 border-b border-hairline px-5 py-3.5 transition-colors last:border-0 hover:bg-surface-alt">
      <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
        <p className="truncate text-[16px] font-medium leading-6 tracking-[-0.016px] text-ink">{item.title}</p>
        <p className="truncate text-[14px] leading-5 text-ink-tertiary">{item.detail}</p>
      </div>
      <Pill tone={item.tone}>{item.age}</Pill>
      <ChevronRight size={18} className="shrink-0 text-ink-tertiary" />
    </Link>
  );
}

type AttentionListProps = {
  items: AttentionItem[];
  showAll: boolean;
  onToggleShowAll: () => void;
  /** Active search query; adds a match count footer. */
  search: string;
};

export function AttentionList({ items, showAll, onToggleShowAll, search }: AttentionListProps) {
  return (
    <Card>
      <CardHeader
        title="Needs your attention"
        action={
          <button type="button" onClick={onToggleShowAll} className="text-[14px] leading-5 text-brand hover:underline">
            {showAll ? "Show less" : "View all"}
          </button>
        }
      />
      {items.length ? (
        <div className="border-t border-hairline">
          {items.map((item) => (
            <AttentionRow key={`${item.title}-${item.detail}`} item={item} />
          ))}
        </div>
      ) : (
        <div className="border-t border-hairline px-5 py-12 text-center">
          <p className="text-[14px] font-semibold text-ink-tertiary">No matching items</p>
          <p className="mt-1 text-[12px] text-ink-tertiary">Try another booking, agency or supplier name.</p>
        </div>
      )}
      {search && items.length > 0 && (
        <div className="border-t border-hairline px-5 py-3 text-[12px] text-ink-tertiary">
          {items.length} matching item{items.length === 1 ? "" : "s"}
        </div>
      )}
    </Card>
  );
}
