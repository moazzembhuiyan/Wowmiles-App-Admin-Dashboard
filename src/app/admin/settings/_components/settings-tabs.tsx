"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const tabs = [
  { label: "Programme", href: "/admin/settings" },
  { label: "Profile", href: "/admin/profile" },
  { label: "Categories", href: "/admin/settings/categories" },
];

export function SettingsTabs() {
  const pathname = usePathname();
  return (
    <nav className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-xl border border-hairline bg-surface-alt p-1">
      {tabs.map((t) => {
        const active = pathname === t.href;
        return (
          <Link
            key={t.href}
            href={t.href}
            aria-current={active ? "page" : undefined}
            className={`shrink-0 rounded-lg px-5 py-2 text-[14px] font-medium leading-5 ${
              active ? "bg-surface text-ink shadow-card" : "text-ink-tertiary hover:text-ink"
            }`}
          >
            {t.label}
          </Link>
        );
      })}
    </nav>
  );
}
