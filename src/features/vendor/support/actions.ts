"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, runData, type ActionData, type ActionResult } from "@/features/vendor/action";
import { ABOUT_CATEGORIES } from "./data/support";

const MESSAGES: Record<string, string> = {
  TOO_MANY_OPEN_TICKETS: "You have too many open requests. Close one before opening another.",
  TICKET_CLOSED: "This request is closed. Reopen it to reply.",
  TICKET_ALREADY_CLOSED: "This request is already closed.",
  TICKET_NOT_CLOSED: "This request is not closed.",
  REOPEN_WINDOW_PASSED: "This request was closed more than 14 days ago. Open a new request instead.",
  TICKET_NOT_FOUND: "That request no longer exists.",
};

const done = <T extends { ok: boolean }>(r: T): T => {
  if (r.ok) revalidatePath("/vendor/support", "layout");
  return r;
};

export async function createRequest(
  subject: string,
  about: string,
  message: string,
  idempotencyKey: string,
): Promise<ActionData<{ reference: string }>> {
  return done(
    await runData(async () => {
      const { data } = await api<{ publicId: string }>("/tickets", {
        method: "POST",
        idempotencyKey,
        body: { subject, category: ABOUT_CATEGORIES[about] ?? "other", message },
      });
      return { reference: data.publicId };
    }, MESSAGES),
  );
}

export async function sendReply(id: string, text: string): Promise<ActionResult> {
  return done(await run(() => api("/messages", { method: "POST", body: { chatId: id, text } }), MESSAGES));
}

export async function closeRequest(id: string): Promise<ActionResult> {
  return done(await run(() => api(`/tickets/${id}/close`, { method: "POST", body: {} }), MESSAGES));
}

export async function reopenRequest(id: string): Promise<ActionResult> {
  return done(await run(() => api(`/tickets/${id}/reopen`, { method: "POST", body: {} }), MESSAGES));
}
