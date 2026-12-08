import type { ReadonlyURLSearchParams } from "next/navigation";
import { PAGE_LIMIT, type PageParams } from "@/lib/paging";

/** `page` and `q` from the URL, like `readPaging` on the server: `q` goes to the backend as `searchTerm`. */
export function pagingFrom(params: ReadonlyURLSearchParams): PageParams {
  const page = Math.floor(Number(params.get("page")));
  const q = params.get("q")?.trim().slice(0, 100);
  return { page: Number.isFinite(page) && page >= 1 ? page : 1, limit: PAGE_LIMIT, ...(q ? { searchTerm: q } : {}) };
}
