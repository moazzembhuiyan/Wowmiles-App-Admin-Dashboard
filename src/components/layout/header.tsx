"use client";

import { Bell, Menu, Search } from "lucide-react";
import { useState } from "react";
import { PageActionsSlot, usePageMetaValue } from "./page-meta";
import type { PortalConfig } from "./portal-config";
import { useGlobalSearch } from "./search-context";

type HeaderProps = {
  config: PortalConfig;
  onMenuClick: () => void;
};

export function Header({ config, onMenuClick }: HeaderProps) {
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const { search, setSearch } = useGlobalSearch();
  const meta = usePageMetaValue();

  return (
    <header className="sticky top-0 z-20 flex h-[88px] items-center gap-4 border-b border-hairline bg-surface px-4 md:px-8">
      <button
        type="button"
        className="flex size-[42px] shrink-0 items-center justify-center rounded-xl bg-surface-alt text-ink-tertiary lg:hidden"
        aria-label="Open navigation"
        onClick={onMenuClick}
      >
        <Menu size={19} />
      </button>

      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        <h1 className="truncate text-[20px] font-semibold leading-7 tracking-[-0.2px] text-ink">
          {meta.title}
        </h1>
        {meta.subtitle && (
          <p className="truncate text-[14px] leading-5 text-ink-tertiary">{meta.subtitle}</p>
        )}
      </div>

      <PageActionsSlot />

      <label className="relative hidden h-[42px] w-[260px] shrink-0 items-center md:flex">
        <Search
          size={17}
          className="pointer-events-none absolute left-3.5 text-ink-tertiary"
        />
        <input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder={config.searchPlaceholder}
          aria-label={config.searchPlaceholder}
          className="h-full w-full rounded-xl border border-transparent bg-surface-alt pl-[41px] pr-4 text-[14px] text-ink outline-none transition placeholder:text-ink-tertiary focus:border-[#aab0e6] focus:bg-white"
        />
      </label>

      <div className="relative shrink-0">
        <button
          type="button"
          className="relative flex size-[42px] items-center justify-center rounded-xl bg-surface-alt text-ink-tertiary transition-colors hover:bg-brand-subtle hover:text-brand"
          aria-label="Notifications"
          aria-expanded={notificationsOpen}
          onClick={() => setNotificationsOpen((value) => !value)}
        >
          <Bell size={18} />
        </button>
        {notificationsOpen && (
          <div className="absolute right-0 top-12 z-30 w-[min(320px,calc(100vw-2rem))] rounded-2xl border border-hairline bg-white p-4 shadow-xl">
            <p className="text-[14px] font-semibold text-ink">Notifications</p>
            <p className="mt-2 text-[13px] leading-5 text-ink-tertiary">
              {config.notificationsSummary}
            </p>
          </div>
        )}
      </div>
    </header>
  );
}
