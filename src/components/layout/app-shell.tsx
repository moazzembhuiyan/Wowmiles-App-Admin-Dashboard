"use client";

import { Suspense, useState, type ReactNode } from "react";
import { Header } from "./header";
import { PageSkeleton } from "./page-skeleton";
import { PageMetaProvider } from "./page-meta";
import type { PortalConfig } from "./portal-config";
import { SearchProvider } from "./search-context";
import { Sidebar } from "./sidebar";

type AppShellProps = {
  config: PortalConfig;
  children: ReactNode;
};

/** Sidebar + top bar + page area. Shared by every portal; differences come from `config`. */
export function AppShell({ config, children }: AppShellProps) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <SearchProvider>
      <PageMetaProvider>
        <div className="min-h-screen bg-canvas">
          <a
            href="#main-content"
            className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-lg focus:bg-white focus:px-4 focus:py-2 focus:text-[14px] focus:font-medium focus:text-brand focus:shadow-lg"
          >
            Skip to content
          </a>
          <Suspense fallback={null}>
            <Sidebar config={config} open={menuOpen} onClose={() => setMenuOpen(false)} />
          </Suspense>
          <main id="main-content" tabIndex={-1} className="min-h-screen outline-none lg:pl-[264px]">
            <Header config={config} onMenuClick={() => setMenuOpen(true)} />
            <Suspense fallback={<PageSkeleton />}>{children}</Suspense>
          </main>
        </div>
      </PageMetaProvider>
    </SearchProvider>
  );
}
