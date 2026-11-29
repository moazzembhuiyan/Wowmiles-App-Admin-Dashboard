import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { ApiError } from "@/lib/api";
import { AUDIENCES, CATEGORIES, CHANNELS, type Announcement, type ComposeInitial, type Template } from "./types";

type ApiAnnouncement = {
  id: string;
  publicId: string;
  title: string;
  body?: string;
  category: string;
  audience: { roles: string[]; tiers: string[]; countries: string[]; verifiedOnly: boolean; userIds: string[] };
  channels: { inApp: boolean; push: boolean; email: boolean };
  status: Announcement["status"];
  scheduledAt: string | null;
  expiresAt?: string | null;
  sentAt: string | null;
  stats: { openedPct: number };
};

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

function audienceLabel(a: ApiAnnouncement["audience"]): string {
  if (a.userIds.length) return `${a.userIds.length} chosen user${a.userIds.length === 1 ? "" : "s"}`;
  const preset = AUDIENCES.find(
    (p) =>
      p.audience.roles.join() === a.roles.join() &&
      p.audience.tiers.join() === a.tiers.join() &&
      p.audience.verifiedOnly === a.verifiedOnly &&
      !a.countries.length,
  );
  if (preset) return preset.label;
  return [a.roles.join(", "), a.tiers.join(", ")].filter(Boolean).join(" · ");
}

function channelLabel(c: ApiAnnouncement["channels"]): string {
  const parts = [c.push && "Push", c.inApp && "in-app", c.email && "email"].filter(Boolean) as string[];
  const text = parts.join(" + ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}

export function toAnnouncement(a: ApiAnnouncement): Announcement {
  const sent =
    a.status === "draft"
      ? "Draft"
      : a.status === "scheduled" && a.scheduledAt
        ? `Scheduled ${day(a.scheduledAt)}`
        : a.sentAt
          ? day(a.sentAt)
          : a.status === "cancelled"
            ? "Cancelled"
            : "—";
  return {
    id: a.id,
    title: a.title,
    body: a.body,
    type: CATEGORIES.find((c) => c.value === a.category)?.label ?? a.category,
    audience: audienceLabel(a.audience),
    channel: channelLabel(a.channels),
    sent,
    opened: a.sentAt ? `${a.stats.openedPct}%` : "—",
    openedTone: !a.sentAt || a.stats.openedPct >= 50 ? "success" : "warning",
    status: a.status,
  };
}

/** One announcement shaped for the compose form; null when it is missing or can no longer be edited. */
export async function getAnnouncementForEdit(id: string): Promise<ComposeInitial | null> {
  try {
    const { data } = await api<ApiAnnouncement>(`/admin/announcements/${encodeURIComponent(id)}`);
    if (data.status !== "draft" && data.status !== "scheduled") return null;
    const channel = CHANNELS.find((c) => c.value.inApp === data.channels.inApp && c.value.push === data.channels.push && c.value.email === data.channels.email)?.label;
    return {
      id: data.id,
      status: data.status,
      title: data.title,
      body: data.body ?? "",
      category: CATEGORIES.find((c) => c.value === data.category)?.label ?? CATEGORIES[0].label,
      audience: audienceLabel(data.audience),
      channel: channel ?? channelLabel(data.channels),
      scheduledAt: data.scheduledAt ?? "",
      expiresAt: data.expiresAt ? data.expiresAt.slice(0, 10) : "",
    };
  } catch (e) {
    if (e instanceof ApiError && (e.status === 404 || e.status === 400)) return null;
    throw e;
  }
}

export async function listAnnouncements(paging: PageParams): Promise<{ rows: Announcement[]; total: number; page: PageInfo }> {
  const { data, meta } = await api<ApiAnnouncement[]>("/admin/announcements", { query: { ...paging } });
  return { rows: data.map(toAnnouncement), total: Number(meta?.total ?? data.length), page: pageInfo(meta, paging, data.length) };
}

type ApiTemplate = { key: string; category: string; params: string[]; en: { title: string; message: string } };

export async function listTemplates(): Promise<{ rows: Template[]; total: number }> {
  const { data } = await api<ApiTemplate[]>("/admin/notification-templates");
  const rows = data.map<Template>((t) => ({
    id: t.key,
    name: t.en.title,
    detail: t.en.message,
    trigger: "Automatic",
    channel: "Push + in-app",
    audience: t.category,
    used: t.params.length ? t.params.join(", ") : "—",
  }));
  return { rows, total: rows.length };
}
