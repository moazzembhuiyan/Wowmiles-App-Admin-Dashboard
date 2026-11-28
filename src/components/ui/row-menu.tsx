"use client";

import { Eye, MoreVertical, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { createContext, useContext, useRef, useState, type MouseEvent } from "react";
import { createPortal } from "react-dom";
import { cn } from "@/lib/cn";
import { useDismiss } from "@/lib/use-dismiss";

export type MenuItem = {
  label: string;
  icon?: LucideIcon;
  href?: string;
  onClick?: () => void;
  danger?: boolean;
  /** Draw a divider above. Defaults to true for a danger item that follows a non-danger one. */
  divider?: boolean;
};

/**
 * Lets a portal narrow every row menu beneath it (e.g. hide write actions for a read-only role).
 * Defaults to showing everything.
 */
export const MenuFilterContext = createContext<(items: MenuItem[]) => MenuItem[]>((items) => items);

const MENU_WIDTH = 208;
const ITEM_HEIGHT = 40;
const GAP = 4;

const iconButton =
  "flex size-8 items-center justify-center rounded-lg text-ink-tertiary hover:bg-surface-alt hover:text-ink";

/**
 * Kebab menu. The popover is portaled and fixed-positioned so scrolling or
 * overflow-hidden tables never clip it; it flips above when there is no room
 * below and closes on outside click, Escape, scroll and resize.
 */
export function RowMenu({ items: allItems, label = "Row actions" }: { items: MenuItem[]; label?: string }) {
  const filter = useContext(MenuFilterContext);
  const items = filter(allItems);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const close = () => setPos(null);
  useDismiss(pos !== null, close, [button, menu], true);

  const toggle = (e: MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation(); // rows may be clickable
    if (pos) return close();
    const rect = button.current?.getBoundingClientRect();
    if (!rect) return;
    const height = items.length * ITEM_HEIGHT + 16;
    const fitsBelow = rect.bottom + GAP + height <= window.innerHeight;
    setPos({
      top: fitsBelow ? rect.bottom + GAP : Math.max(8, rect.top - height - GAP),
      left: Math.max(8, rect.right - MENU_WIDTH),
    });
  };

  if (items.length === 0) return null;

  return (
    <>
      <button
        ref={button}
        type="button"
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={pos !== null}
        onClick={toggle}
        className={iconButton}
      >
        <MoreVertical size={17} />
      </button>
      {pos &&
        createPortal(
          <div
            ref={menu}
            role="menu"
            onClick={(e) => e.stopPropagation()}
            style={{ top: pos.top, left: pos.left, width: MENU_WIDTH }}
            className="fixed z-50 rounded-xl border border-hairline bg-surface p-1.5 shadow-[0_12px_32px_rgba(16,24,40,0.14)]"
          >
            {items.map((item, i) => {
              const Icon = item.icon;
              const divider = item.divider ?? (item.danger && i > 0 && !items[i - 1].danger);
              const className = cn(
                "flex h-10 w-full items-center gap-2.5 rounded-lg px-2.5 text-left text-[14px] font-medium hover:bg-surface-alt",
                item.danger ? "text-error-ink" : "text-ink",
              );
              const content = (
                <>
                  {Icon && <Icon size={16} className={item.danger ? "text-error-ink" : "text-ink-tertiary"} />}
                  {item.label}
                </>
              );
              return (
                <div key={item.label} className={cn(divider && "mt-1 border-t border-hairline pt-1")}>
                  {item.href ? (
                    <Link href={item.href} role="menuitem" className={className} onClick={close}>
                      {content}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      role="menuitem"
                      className={className}
                      onClick={() => {
                        close();
                        item.onClick?.();
                      }}
                    >
                      {content}
                    </button>
                  )}
                </div>
              );
            })}
          </div>,
          document.body,
        )}
    </>
  );
}

/** Trailing cell of a list row: optional view (eye) action plus the kebab menu. */
export function RowActions({
  viewHref,
  onView,
  viewLabel = "View",
  items,
  menuLabel,
}: {
  viewHref?: string;
  onView?: () => void;
  viewLabel?: string;
  items?: MenuItem[];
  menuLabel?: string;
}) {
  return (
    <div className="flex items-center justify-end gap-1">
      {viewHref ? (
        <Link href={viewHref} aria-label={viewLabel} className={iconButton}>
          <Eye size={17} />
        </Link>
      ) : (
        onView && (
          <button type="button" aria-label={viewLabel} onClick={onView} className={iconButton}>
            <Eye size={17} />
          </button>
        )
      )}
      {items && items.length > 0 && <RowMenu items={items} label={menuLabel} />}
    </div>
  );
}
