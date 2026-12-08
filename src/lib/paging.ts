/** Server-side paging: the page number lives in the URL (`?page=2`) and the backend returns the slice plus `meta`. */
export const PAGE_LIMIT = 25;

export type PageParams = { page: number; limit: number; searchTerm?: string };
export type PageInfo = { page: number; limit: number; total: number; pages: number };
export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** `page` and `q` from the URL (page is 1-based, clamped); `q` goes to the backend as `searchTerm`. `limit` is fixed so links stay short. */
export async function readPaging(searchParams: SearchParams): Promise<PageParams> {
  const params = await searchParams;
  const page = Math.floor(Number(first(params.page)));
  const q = first(params.q)?.trim().slice(0, 100);
  return { page: Number.isFinite(page) && page >= 1 ? page : 1, limit: PAGE_LIMIT, ...(q ? { searchTerm: q } : {}) };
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

/**
 * Picks the tab for a list: an explicit `?tab=` always wins, otherwise the first tab (in `order`) whose count is above 0.
 * `load(tab)` fetches the list for a tab; `counts` reads the per-tab totals from its result. If every tab is empty the first tab is used.
 */
export async function loadWithDefaultTab<R, T extends string>(
  explicit: string | undefined,
  order: readonly T[],
  isTab: (v: string | undefined) => v is T,
  load: (tab: T) => Promise<R>,
  counts: (result: R) => Partial<Record<T, number>>,
): Promise<{ tab: T; result: R }> {
  const initial = isTab(explicit) ? explicit : order[0];
  const result = await load(initial);
  if (isTab(explicit)) return { tab: initial, result };
  const c = counts(result);
  if ((c[initial] ?? 0) > 0) return { tab: initial, result };
  const next = order.find((t) => (c[t] ?? 0) > 0);
  return next && next !== initial ? { tab: next, result: await load(next) } : { tab: initial, result };
}
