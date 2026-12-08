import type { ApiAnnouncement, ApiNotificationTemplate } from "@/redux/api/notificationsApi";
import { parseApiError } from "@/utils/customMessage";
import { AUDIENCES, CATEGORIES, CHANNELS, type Announcement, type ComposeInitial, type Template } from "./types";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short" });

export function audienceLabel(a: ApiAnnouncement["audience"]): string {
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

/** One announcement shaped for the compose form; null when it can no longer be edited. */
export function toComposeInitial(data: ApiAnnouncement): ComposeInitial | null {
  if (data.status !== "draft" && data.status !== "scheduled") return null;
  const channel = CHANNELS.find(
    (c) => c.value.inApp === data.channels.inApp && c.value.push === data.channels.push && c.value.email === data.channels.email,
  )?.label;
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
}

export function toTemplate(t: ApiNotificationTemplate): Template {
  return {
    id: t.key,
    name: t.en.title,
    detail: t.en.message,
    trigger: "Automatic",
    channel: "Push + in-app",
    audience: t.category,
    used: t.params.length ? t.params.join(", ") : "—",
  };
}

const MESSAGES: Record<string, string> = {
  ANNOUNCEMENT_NOT_SENDABLE: "Only drafts can be sent.",
  ANNOUNCEMENT_NOT_CANCELLABLE: "Only scheduled announcements can be cancelled.",
  ANNOUNCEMENT_NOT_EDITABLE: "This announcement can no longer be edited.",
  AUDIENCE_EMPTY: "No one matches this audience.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/** Readable message for a failed announcement write. */
export function announcementError(err: unknown): string {
  const { code, message } = parseApiError(err);
  return MESSAGES[code] ?? message;
}
