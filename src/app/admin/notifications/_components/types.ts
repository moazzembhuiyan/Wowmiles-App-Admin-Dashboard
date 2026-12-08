export const notificationTabs = [
  { label: "Sent" as const, href: "/admin/notifications" },
  { label: "Templates" as const, href: "/admin/notifications/templates" },
];

export type Announcement = {
  id: string;
  title: string;
  body?: string;
  type: string;
  audience: string;
  channel: string;
  sent: string;
  opened: string;
  openedTone: "warning" | "error" | "success";
  status: "draft" | "scheduled" | "sending" | "sent" | "cancelled" | "expired" | "failed";
};

export type Template = {
  id: string;
  name: string;
  detail: string;
  trigger: "Automatic" | "Manual";
  channel: string;
  audience: string;
  used: string;
};

/** An announcement loaded into the compose form for editing. Only drafts and scheduled ones can be edited. */
export type ComposeInitial = {
  id: string;
  status: "draft" | "scheduled";
  title: string;
  body: string;
  category: string;
  audience: string;
  channel: string;
  /** ISO date-time, or empty for a draft that sends immediately. */
  scheduledAt: string;
  /** ISO date, or empty. */
  expiresAt: string;
};

const none = { countries: [], userIds: [] };

/** Audience presets the compose form offers, and the backend audience each one means. */
export const AUDIENCES = [
  { label: "All agents", audience: { roles: ["agent"], tiers: [], verifiedOnly: false, ...none } },
  { label: "Verified agents", audience: { roles: ["agent"], tiers: [], verifiedOnly: true, ...none } },
  { label: "Gold agents", audience: { roles: ["agent"], tiers: ["gold"], verifiedOnly: false, ...none } },
  { label: "Platinum agents", audience: { roles: ["agent"], tiers: ["platinum"], verifiedOnly: false, ...none } },
  { label: "All suppliers", audience: { roles: ["supplier"], tiers: [], verifiedOnly: false, ...none } },
  { label: "All providers", audience: { roles: ["provider"], tiers: [], verifiedOnly: false, ...none } },
  { label: "Everyone", audience: { roles: ["agent", "supplier", "provider"], tiers: [], verifiedOnly: false, ...none } },
];

export const CHANNELS = [
  { label: "Push and in-app", value: { inApp: true, push: true, email: false } },
  { label: "Push and email", value: { inApp: false, push: true, email: true } },
  { label: "In-app", value: { inApp: true, push: false, email: false } },
  { label: "Email", value: { inApp: false, push: false, email: true } },
];

export const CATEGORIES = [
  { label: "Campaign launch", value: "promo" },
  { label: "Event reminder", value: "events" },
  { label: "Academy", value: "academy" },
  { label: "Miles", value: "miles" },
  { label: "Bookings", value: "bookings" },
  { label: "Account", value: "account" },
];
