"use client";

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
  if (info.pages <= 1) return null;

  const go = (page: number) => {
    const next = new URLSearchParams(params.toString());
    if (page <= 1) next.delete("page");
    else next.set("page", String(page));
    const qs = next.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname);
  };

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[14px] leading-5 text-ink-tertiary">
        Page {info.page} of {info.pages} · {info.total} {noun}
      </p>
      <Pagination page={info.page} pages={info.pages} onChange={go} />
    </div>
  );
}
