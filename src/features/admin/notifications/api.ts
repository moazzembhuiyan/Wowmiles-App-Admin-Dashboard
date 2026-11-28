import { api } from "@/lib/api";
import { pageInfo, type PageInfo, type PageParams } from "@/lib/paging";
import { AUDIENCES, CATEGORIES, type Announcement, type Template } from "./types";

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
