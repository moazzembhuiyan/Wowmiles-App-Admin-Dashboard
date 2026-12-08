import Link from "next/link";
import { cn } from "@/lib/cn";

type Count = string | number;

/** Underline tabs for use inside a card header. Tabs are identified by label. */
export function Tabs<T extends string>({
  tabs,
  value,
  onChange,
}: {
  tabs: { label: T; count?: Count }[];
  value: T;
  onChange: (value: T) => void;
}) {
  return (
    <div role="tablist" className="flex max-w-full gap-1 overflow-x-auto border-b border-hairline px-5">
      {tabs.map(({ label, count }) => {
        const active = label === value;
        return (
          <button
            key={label}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(label)}
            className={cn(
              "-mb-px flex shrink-0 items-center gap-2 border-b-2 px-3 py-3 text-[14px] font-medium",
              active ? "border-brand text-brand" : "border-transparent text-ink-tertiary hover:text-ink",
            )}
          >
            {label}
            {count !== undefined && (
              <span className={cn("rounded-full px-2 py-0.5 text-[12px]", active ? "bg-brand-subtle" : "bg-surface-alt")}>
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

export type PillTab = { key: string; label: string; count?: Count; href?: string };

/** Filled chip tabs with counts. A tab with `href` renders as a link. */
export function PillTabs({
  tabs,
  value,
  onChange,
  label = "Filter view",
}: {
  tabs: PillTab[];
  value: string;
  onChange?: (key: string) => void;
  label?: string;
}) {
  return (
    <div role="tablist" aria-label={label} className="flex max-w-full gap-2 overflow-x-auto pb-0.5">
      {tabs.map((tab) => {
        const active = tab.key === value;
        const className = cn(
          "flex h-10 shrink-0 items-center gap-2.5 rounded-xl border px-3.5 text-[14px] font-semibold leading-5 transition-colors",
          active ? "border-brand bg-brand text-white" : "border-hairline bg-surface text-ink hover:bg-surface-alt",
        );
        const inner = (
          <>
            {tab.label}
            {tab.count !== undefined && (
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[12px] font-semibold leading-4",
                  active ? "bg-white/20 text-white" : "bg-surface-alt text-ink-tertiary",
                )}
              >
                {tab.count}
              </span>
            )}
          </>
        );
        return tab.href ? (
          <Link key={tab.key} href={tab.href} role="tab" aria-selected={active} className={className}>
            {inner}
          </Link>
        ) : (
          <button
            key={tab.key}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange?.(tab.key)}
            className={className}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

/** Segmented switch. Items with `href` are links, otherwise buttons calling `onChange`. */
export function Segmented<T extends string>({
  items,
  value,
  onChange,
}: {
  items: { label: T; href?: string }[];
  value: T;
  onChange?: (value: T) => void;
}) {
  return (
    <div className="inline-flex max-w-full gap-1 self-start overflow-x-auto rounded-[14px] border border-hairline bg-surface-alt p-1">
      {items.map((item) => {
        const active = item.label === value;
        const className = cn(
          "shrink-0 rounded-[10px] px-5 py-2.5 text-[14px] font-medium leading-5 transition-colors",
          active ? "bg-surface text-ink shadow-card" : "text-ink-tertiary hover:text-ink",
        );
        return item.href ? (
          <Link key={item.label} href={item.href} aria-current={active ? "page" : undefined} className={className}>
            {item.label}
          </Link>
        ) : (
          <button
            key={item.label}
            type="button"
            aria-pressed={active}
            onClick={() => onChange?.(item.label)}
            className={className}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

/** Route switcher: a `Segmented` whose items are all links; `active` is a label. */
export function SegmentedLinks({ items, active }: { items: { label: string; href: string }[]; active: string }) {
  return <Segmented items={items} value={active} />;
}
