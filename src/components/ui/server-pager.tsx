"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import type { PageInfo } from "@/lib/paging";
import { Pagination } from "./pagination";
import { UrlSearchSync } from "./url-search-sync";

/** Footer for a server-paged list: moves between pages by changing `?page=` and keeps the other params. */
export function ServerPager({ info, noun = "results" }: { info: PageInfo; noun?: string }) {
  return (
    <>
      <UrlSearchSync />
      <PagerBar info={info} noun={noun} />
    </>
  );
}

function PagerBar({ info, noun }: { info: PageInfo; noun: string }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const pastEnd = info.page > info.pages;
  const go = (page: number, replace = false) => {
    const next = new URLSearchParams(params.toString());
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    const qs = next.toString();
    const href = qs ? `${pathname}?${qs}` : pathname;
    if (replace) router.replace(href);
    else router.push(href);
  };

  // A `?page=` past the end goes to the last page instead of showing "Page 99 of 5".
  useEffect(() => {
    if (pastEnd) go(info.pages, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pastEnd, info.pages]);

  if (info.pages <= 1 || pastEnd) return null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[14px] leading-5 text-ink-tertiary">
        Page {info.page} of {info.pages} · {info.total} {noun}
      </p>
      <Pagination page={info.page} pages={info.pages} onChange={go} />
    </div>
  );
}
