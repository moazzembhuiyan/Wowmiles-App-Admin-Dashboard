"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

/** Helpers for filters that live in the URL. Changing one drops `page` and keeps the other params (search, tab…). */
export function useUrlParams() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const hrefWith = (updates: Record<string, string | undefined>) => {
    const next = new URLSearchParams(params.toString());
    next.delete("page");
    for (const [k, v] of Object.entries(updates)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  return { params, hrefWith, set: (updates: Record<string, string | undefined>) => router.push(hrefWith(updates)) };
}
