"use client";

import { LogOut, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ConfirmModal } from "@/components/ui";
import { useLogout } from "@/hooks/useLogout";
import { startRouteProgress } from "./route-progress-events";
import type { NavGroup, NavItem, PortalConfig } from "./portal-config";

type SidebarProps = {
  config: PortalConfig;
  open: boolean;
  onClose: () => void;
};

/** The nav href that best matches the current path (longest prefix wins, so nested routes pick the right item). */
function activeHref(pathname: string, navigation: NavGroup[]) {
  const hrefs = navigation.flatMap((group) => group.items.map((item) => item.href));
  const matches = hrefs.filter((href) =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`),
  );
  return matches.sort((a, b) => b.length - a.length)[0];
}

function NavLink({ item, active, onClick }: { item: NavItem; active: boolean; onClick: () => void }) {
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onClick}
      aria-current={active ? "page" : undefined}
      className={`flex h-9 w-full items-center gap-3 rounded-xl border px-3 text-left text-[14px] font-medium leading-5 transition-colors ${
        active
          ? "border-white/26 bg-white/14 text-white"
          : "border-transparent text-white/66 hover:bg-white/[0.07] hover:text-white"
      }`}
    >
      <Icon size={18} strokeWidth={2} className="shrink-0" />
      <span className="flex-1 truncate">{item.label}</span>
    </Link>
  );
}

export function Sidebar({ config, open, onClose }: SidebarProps) {
  const [logout] = useLogout();
  const [confirmingLogout, setConfirmingLogout] = useState(false);
  const { brand, navigation, user } = config;
  const pathname = usePathname();
  const currentHref = activeHref(pathname, navigation);

  /** Ends the backend session, clears Redux auth and goes to /login (see useLogout). */
  async function signOut() {
    setConfirmingLogout(false);
    onClose();
    startRouteProgress();
    await logout();
  }
  const BrandIcon = brand.icon;

  return (
    <>
      {open && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-[#080c28]/55 lg:hidden"
          aria-label="Close navigation"
          onClick={onClose}
        />
      )}
      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-[264px] flex-col overflow-hidden bg-[linear-gradient(120deg,#12152f_7.7%,#242c63_84.6%)] text-white transition-transform duration-200 lg:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        {/* Decorative glow */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/sidebar-glow.svg"
          alt=""
          aria-hidden
          className="pointer-events-none absolute left-[60px] top-[-150px] size-[360px] max-w-none"
        />

        <div className="relative mt-7 flex h-11 shrink-0 items-center justify-between px-5">
          <Link
            href={brand.homeHref}
            className="flex min-w-0 flex-1 items-center gap-3"
            onClick={onClose}
            aria-label={`${brand.name} ${brand.tagline} home`}
          >
            <span className="flex size-[38px] shrink-0 items-center justify-center rounded-xl bg-accent text-[#151b46]">
              <BrandIcon size={19} strokeWidth={2} />
            </span>
            <span className="flex min-w-0 flex-col gap-px">
              <span className="text-[16px] font-medium leading-6 tracking-[-0.016px]">
                {brand.name}
              </span>
              <span className="text-[12px] leading-[18px] text-white/55">{brand.tagline}</span>
            </span>
          </Link>
          <button
            type="button"
            className="rounded-md p-1 text-white/70 hover:bg-white/10 lg:hidden"
            aria-label="Close menu"
            onClick={onClose}
          >
            <X size={19} />
          </button>
        </div>

        <nav className="relative mt-6 min-h-0 flex-1 space-y-4 overflow-y-auto px-5 pb-4 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {navigation.map((group, index) => (
            <section key={group.label ?? index}>
              {group.label && (
                <h2 className="mb-2 px-3 text-[11px] font-bold uppercase leading-[14px] tracking-[0.99px] text-white/38">
                  {group.label}
                </h2>
              )}
              <ul className="space-y-0.5">
                {group.items.map((item) => (
                  <li key={item.href}>
                    <NavLink item={item} active={item.href === currentHref} onClick={onClose} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </nav>

        <div className="relative shrink-0 px-5 pb-5 pt-2">
          <button
            type="button"
            onClick={() => setConfirmingLogout(true)}
            aria-label="Sign out"
            className="flex h-14 w-full items-center gap-2.5 rounded-[14px] bg-white/8 px-3 text-left transition-colors hover:bg-white/12"
          >
            <span className="flex size-[34px] shrink-0 items-center justify-center rounded-full bg-white/18 text-[12px] font-semibold tracking-[0.12px] text-white/90">
              {user.initials}
            </span>
            <span className="flex min-w-0 flex-1 flex-col gap-px">
              <span className="truncate text-[14px] font-medium leading-5 text-white/95">
                {user.name}
              </span>
              <span className="text-[12px] leading-[18px] text-white/50">{user.role}</span>
            </span>
            <LogOut size={16} className="shrink-0 text-white/70" />
          </button>
        </div>
      </aside>
      <ConfirmModal
        open={confirmingLogout}
        title="Sign out?"
        body={`You are signed in as ${user.name}. You will need to sign in again to continue.`}
        confirmLabel="Sign out"
        onConfirm={signOut}
        onCancel={() => setConfirmingLogout(false)}
      />
    </>
  );
}
