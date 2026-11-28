"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useGlobalSearch } from "@/components/layout/search-context";

const DEBOUNCE_MS = 350;

/**
 * Mirrors the header search box into `?q=` so server-paged lists search every page, not just the current one.
 * The page param is dropped on each change. On first render the box takes the URL's `?q=` (or is cleared).
 */
export function UrlSearchSync() {
  const { search, setSearch } = useGlobalSearch();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const urlQ = params.get("q") ?? "";
  const seeded = useRef(false);

  useEffect(() => {
    if (seeded.current) return;
    seeded.current = true;
    // Reset to this page's `?q=` so text typed on another page is not applied here.
    setSearch(urlQ);
  }, [urlQ, setSearch]);

  useEffect(() => {
    const q = search.trim();
    if (q === urlQ) return;
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(params.toString());
      if (q) next.set("q", q);
      else next.delete("q");
      next.delete("page");
      const qs = next.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname);
    }, DEBOUNCE_MS);
    return () => window.clearTimeout(timer);
  }, [search, urlQ, params, pathname, router]);

  return null;
}
