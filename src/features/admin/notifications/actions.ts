"use server";

import { runAction } from "@/features/admin/action-kit";
import { api, newIdempotencyKey } from "@/lib/api";
import { AUDIENCES, CATEGORIES, CHANNELS } from "./types";

const MESSAGES: Record<string, string> = {
  ANNOUNCEMENT_NOT_SENDABLE: "Only drafts can be sent.",
  ANNOUNCEMENT_NOT_CANCELLABLE: "Only scheduled announcements can be cancelled.",
  ANNOUNCEMENT_NOT_EDITABLE: "This announcement can no longer be edited.",
  AUDIENCE_EMPTY: "No one matches this audience.",
};

const PATHS = ["/notifications"];

export type ComposeInput = {
  /** Set when editing an existing draft or scheduled announcement. */
  id?: string;
  /** On edit, only send the audience and channel when the admin changed them. */
  audienceChanged?: boolean;
  channelChanged?: boolean;
  title: string;
  body: string;
  category: string;
  audience: string;
  channel: string;
  /** Local date-time, or empty to send immediately. */
  scheduledAt: string;
  /** ISO date, or empty. */
  expiresAt: string;
  send: boolean;
};

export async function audienceCount(label: string): Promise<number | null> {
  const preset = AUDIENCES.find((a) => a.label === label);
  if (!preset) return null;
  try {
    const { data } = await api<{ count: number }>("/admin/announcements/audience-preview", {
      method: "POST",
      body: { audience: preset.audience },
    });
    return data.count;
  } catch {
    return null;
  }
}

/** Creates the draft and, when `send` is set, sends it with one idempotency key. */
export async function composeAnnouncement(input: ComposeInput) {
  const audience = AUDIENCES.find((a) => a.label === input.audience)?.audience;
  const channels = CHANNELS.find((c) => c.label === input.channel)?.value;
  const category = CATEGORIES.find((c) => c.label === input.category)?.value ?? "promo";
  const scheduledAt = input.scheduledAt ? new Date(input.scheduledAt).toISOString() : null;
  return runAction(
    async () => {
      const fields = {
        title: input.title,
        body: input.body,
        category,
        scheduledAt,
        expiresAt: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59Z`).toISOString() : null,
      };
      const { data } = input.id
        ? await api<{ id: string }>(`/admin/announcements/${input.id}`, {
            method: "PATCH",
            body: {
              ...fields,
              ...(input.audienceChanged ? { audience } : {}),
              ...(input.channelChanged ? { channels } : {}),
            },
          })
        : await api<{ id: string }>("/admin/announcements", { method: "POST", body: { ...fields, audience, channels, link: null } });
      if (input.send) {
        await api(`/admin/announcements/${data.id}/send`, {
          method: "POST",
          body: scheduledAt ? { scheduledAt } : {},
          idempotencyKey: newIdempotencyKey(),
        });
      }
      return data.id;
    },
    PATHS,
    MESSAGES,
  );
}

export async function sendAnnouncement(id: string) {
  return runAction(
    () => api(`/admin/announcements/${id}/send`, { method: "POST", body: {}, idempotencyKey: newIdempotencyKey() }),
    PATHS,
    MESSAGES,
  );
}

export async function cancelAnnouncement(id: string) {
  return runAction(() => api(`/admin/announcements/${id}/cancel`, { method: "POST", body: {} }), PATHS, MESSAGES);
}

export async function deleteAnnouncement(id: string) {
  return runAction(() => api(`/admin/announcements/${id}`, { method: "DELETE" }), PATHS, MESSAGES);
}
