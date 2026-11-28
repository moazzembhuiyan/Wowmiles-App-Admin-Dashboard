import type { ReactNode } from "react";
import { ArrowDown, ArrowUp, Trash2, type LucideIcon } from "lucide-react";
import { Card, RowMenu, type MenuItem } from "@/components/ui";

/** Returns a copy of `list` with the item at `index` moved one step in `dir`. */
export function move<T>(list: T[], index: number, dir: -1 | 1): T[] {
  const target = index + dir;
  if (target < 0 || target >= list.length) return list;
  const next = [...list];
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

/** Main column plus a sidebar of notes, shared by every editor tab. */
export function TabLayout({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
      <div className="flex flex-col gap-4">{children}</div>
      <div className="flex flex-col gap-4">{aside}</div>
    </div>
  );
}

/** Card with a heading and a numbered list of rows. */
export function NumberedPanel({
  title,
  subtitle,
  emptyText,
  isEmpty,
  children,
}: {
  title: string;
  subtitle: string;
  emptyText: string;
  isEmpty: boolean;
  children: ReactNode;
}) {
  return (
    <Card>
      <div className="p-5 pb-3">
        <h2 className="text-[20px] font-semibold leading-7 tracking-[-0.12px] text-ink">{title}</h2>
        <p className="mt-0.5 text-[14px] leading-5 text-ink-tertiary">{subtitle}</p>
      </div>
      {isEmpty && <p className="px-5 pb-6 text-[14px] text-ink-tertiary">{emptyText}</p>}
      <ol>{children}</ol>
    </Card>
  );
}

type NumberedRowProps = {
  number: number;
  menuLabel: string;
  menuItems: MenuItem[];
  children: ReactNode;
};

export function NumberedRow({ number, menuLabel, menuItems, children }: NumberedRowProps) {
  return (
    <li className="flex items-center gap-4 border-t border-hairline px-5 py-3.5 first:border-t-0">
      <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-surface-alt text-[14px] text-ink-tertiary">
        {number}
      </span>
      {children}
      <RowMenu label={menuLabel} items={menuItems} />
    </li>
  );
}

/** Move up / move down / delete entries for a reorderable list. */
export function reorderItems<T>({
  index,
  setList,
  deleteLabel,
  onDelete,
  extra = [],
}: {
  index: number;
  setList: (update: (prev: T[]) => T[]) => void;
  deleteLabel: string;
  onDelete: () => void;
  extra?: { label: string; icon: LucideIcon; onClick: () => void }[];
}): MenuItem[] {
  return [
    ...extra,
    { label: "Move up", icon: ArrowUp, onClick: () => setList((p) => move(p, index, -1)) },
    { label: "Move down", icon: ArrowDown, onClick: () => setList((p) => move(p, index, 1)) },
    { label: deleteLabel, icon: Trash2, danger: true, onClick: onDelete },
  ];
}
