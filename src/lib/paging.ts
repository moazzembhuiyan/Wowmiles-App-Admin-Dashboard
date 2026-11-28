/** Server-side paging: the page number lives in the URL (`?page=2`) and the backend returns the slice plus `meta`. */
export const PAGE_LIMIT = 25;

export type PageParams = { page: number; limit: number };
export type PageInfo = { page: number; limit: number; total: number; pages: number };
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** `page` from the URL (1-based, clamped); `limit` is fixed so links stay short. */
export async function readPaging(searchParams: SearchParams): Promise<PageParams> {
  const page = Math.floor(Number(first((await searchParams).page)));
  return { page: Number.isFinite(page) && page >= 1 ? page : 1, limit: PAGE_LIMIT };
}

/** A single search param, e.g. `?tab=confirmed`. */
export async function readParam(searchParams: SearchParams, key: string): Promise<string | undefined> {
  return first((await searchParams)[key]) || undefined;
}

/** Normalises the backend `meta` (`page`, `limit`, `total`, `totalPage`). */
export function pageInfo(meta: Record<string, unknown> | undefined, params: PageParams, fallbackTotal: number): PageInfo {
  const limit = Number(meta?.limit) || params.limit;
  const total = Number(meta?.total ?? fallbackTotal);
  return { page: Number(meta?.page) || params.page, limit, total, pages: Number(meta?.totalPage) || Math.max(1, Math.ceil(total / limit)) };
}
