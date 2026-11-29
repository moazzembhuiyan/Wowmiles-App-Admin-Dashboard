import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import type { AuditCategory, AuditEntry, ChangeTone } from "./types";

type ApiAudit = {
  id: string;
  publicId: string | null;
  createdAt: string;
  group: "loyalty" | "finance" | "accounts" | "other";
  action: string;
  entityType: string;
  entityId: string;
  entityLabel?: string | null;
  actor: { id: string; name: string | null; role: string; adminRole: string | null } | null;
  reason?: string | null;
  appliesFrom: string | null;
  before: unknown;
  after: unknown;
};

const GROUP: Record<string, AuditCategory> = { loyalty: "Loyalty", finance: "Finance", accounts: "Accounts", other: "Accounts" };
const ROLE: Record<string, string> = { administrator: "Administrator", operations: "Operations", finance: "Finance", read_only: "Read only" };

const humanise = (s: string) => {
  const t = s.replace(/[._]/g, " ").replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase();
  return t.charAt(0).toUpperCase() + t.slice(1);
};
const short = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
const long = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric" });

const RAW_ID = /^[0-9a-f]{24}$/i;
const isRawId = (k: string, x: unknown) => k === "id" || k === "_id" || (typeof x === "string" && RAW_ID.test(x));

/** Summary of a before/after snapshot; database ids are never shown. `pill` is the short form for the list. */
function show(v: unknown): { value: string; note: string; pill: string } | undefined {
  if (v === null || v === undefined) return undefined;
  if (typeof v !== "object") {
    const value = typeof v === "string" && RAW_ID.test(v) ? "Updated" : String(v);
    return { value, note: "", pill: value };
  }
  const entries = Object.entries(v as Record<string, unknown>).filter(([k, x]) => (x === null || typeof x !== "object") && !isRawId(k, x));
  if (!entries.length) return { value: "Updated", note: "", pill: "Updated" };
  const [[k, first]] = entries;
  // The list pill prefers a word ("active") over a figure; a bare number is shown with its field name ("Version 11").
  const [pk, pv] = entries.find(([, x]) => typeof x === "string" && x !== "") ?? entries[0];
  return {
    value: String(first),
    note: entries.length > 1 ? entries.slice(1, 4).map(([a, b]) => `${humanise(a)}: ${b}`).join(" · ") : humanise(k),
    pill: typeof pv === "number" ? `${humanise(pk)} ${pv}` : String(pv),
  };
}

export function toAuditEntry(e: ApiAudit): AuditEntry {
  const when = new Date(e.createdAt);
  const after = show(e.after);
  const before = show(e.before);
  const tone: ChangeTone = /reverse|suspend|block|reject|cancel|delete|revoke/i.test(e.action) ? "error" : /approve|verify|create|reinstate|invite/i.test(e.action) ? "success" : "neutral";
  const id = e.publicId ?? e.id;
  return {
    id: e.publicId ?? e.id,
    category: GROUP[e.group] ?? "Accounts",
    when: short.format(when).replace(",", " ·"),
    whenLong: long.format(when),
    who: e.actor?.name ?? "System",
    whoRole: e.actor ? (e.actor.adminRole ? (ROLE[e.actor.adminRole] ?? e.actor.adminRole) : humanise(e.actor.role)) : "System",
    action: humanise(e.action),
    record: e.entityLabel ?? `${humanise(e.entityType)} …${e.entityId.slice(-6)}`,
    recordLong: `${humanise(e.entityType)} · ${e.entityLabel ? `${e.entityLabel} · ` : ""}${e.entityId}`,
    change: after ? after.pill : humanise(e.action),
    tone,
    before,
    after,
    reason: e.reason || "No reason given",
    appliesFrom: day.format(e.appliesFrom ? new Date(e.appliesFrom) : when),
    reference: id,
  };
}

export async function listAudit(
  paging: PageParams,
  group?: string,
  actor?: string,
): Promise<{ entries: AuditEntry[]; totals: Record<"All" | AuditCategory, number>; page: PageInfo }> {
  const { data, meta } = await api<ApiAudit[]>("/admin/audit-events", { query: { ...paging, group, actor } });
  const tabs = ((meta?.summary as { tabs?: Record<string, number> } | undefined)?.tabs ?? {}) as Record<string, number>;
  return {
    entries: data.map(toAuditEntry),
    totals: { All: tabs.all ?? data.length, Loyalty: tabs.loyalty ?? 0, Finance: tabs.finance ?? 0, Accounts: tabs.accounts ?? 0 },
    page: pageInfo(meta, paging, data.length),
  };
}

export async function getAuditEntry(id: string): Promise<AuditEntry | null> {
  try {
    const { data } = await api<ApiAudit>(`/admin/audit-events/${encodeURIComponent(id)}`);
    return toAuditEntry(data);
  } catch (e) {
    if (e instanceof Error && "status" in e && (e as { status: number }).status === 404) return null;
    throw e;
  }
}
