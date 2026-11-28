import { apiUrl, parseError } from "@/lib/api";

/** Cookie that carries the signup token between the two application steps. Never readable by scripts. */
export const APPLY_COOKIE = "wm_apply";

/** Plain call without a session: the applicant has no account session yet, only the signup token. */
export async function applyFetch(path: string, init: { method?: string; body?: unknown; token?: string } = {}) {
  const res = await fetch(apiUrl(path), {
    method: init.method ?? "GET",
    cache: "no-store",
    headers: {
      ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      ...(init.token ? { Authorization: `Bearer ${init.token}` } : {}),
    },
    body: init.body !== undefined ? JSON.stringify(init.body) : undefined,
  });
  const json = await res.json().catch(() => null);
  if (!res.ok || !json?.success) throw parseError(res.status, json);
  return json.data;
}

/** Active supplier categories, for the dropdown on step 2. */
export async function listCategories(): Promise<{ id: string; name: string }[]> {
  const rows = (await applyFetch("/supplier-categories")) as { id?: string; _id?: string; name: string }[];
  return rows.map((c) => ({ id: (c.id ?? c._id) as string, name: c.name }));
}
