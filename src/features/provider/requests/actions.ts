"use server";

import { revalidatePath } from "next/cache";
import { api, newIdempotencyKey } from "@/lib/api";
import { run } from "@/features/vendor/action";

const MESSAGES: Record<string, string> = {
  REDEMPTION_NOT_FOUND: "This request no longer exists.",
  REDEMPTION_NOT_AWAITING_PROVIDER: "This request is no longer waiting for your answer.",
  PROVIDER_DEADLINE_PASSED: "The time to answer this request has passed.",
  VOUCHER_CODE_IN_USE: "That voucher code is already in use.",
  CHANGE_OPEN: "A change request is open. Wait for the agent to reply before confirming.",
  CHANGE_ALREADY_REQUESTED: "You already asked this agent for a change.",
  REDEMPTION_NOT_FULFILLABLE: "This booking cannot be marked as attended.",
  ATTENDANCE_TOO_EARLY: "Attendance can be marked from the booked date.",
  DISPUTE_OPEN: "A dispute is open on this booking.",
  DISPUTE_NOT_ALLOWED: "A dispute can only be opened after the booked date, within the dispute window.",
  DISPUTE_ALREADY_OPENED: "A dispute is already open for this booking.",
};

const done = async (call: () => Promise<unknown>) => {
  const result = await run(call, MESSAGES);
  revalidatePath("/provider/requests");
  return result;
};

export type ConfirmInput = { providerReference: string; meetingPoint: string; bringNotes: string };

export async function confirmRequest(id: string, input: ConfirmInput, idempotencyKey: string) {
  const body = Object.fromEntries(Object.entries(input).filter(([, v]) => v.trim()));
  return done(() => api(`/provider/redemptions/${id}/confirm`, { method: "POST", body, idempotencyKey: idempotencyKey || newIdempotencyKey() }));
}

export async function rejectRequest(id: string, reason: string, idempotencyKey: string) {
  return done(() =>
    api(`/provider/redemptions/${id}/decline`, { method: "POST", body: { reason }, idempotencyKey: idempotencyKey || newIdempotencyKey() }),
  );
}

export async function requestChange(id: string, message: string) {
  return done(() => api(`/provider/redemptions/${id}/request-change`, { method: "POST", body: { message } }));
}

export async function markAttended(id: string) {
  return done(() => api(`/provider/redemptions/${id}/attended`, { method: "POST", body: {} }));
}

export async function openDispute(id: string, details: string) {
  return done(() => api(`/provider/redemptions/${id}/dispute`, { method: "POST", body: { reasonCode: "no_show", details } }));
}
