"use server";

import { runAction, type ActionResult } from "@/features/admin/action-kit";
import { api } from "@/lib/api";

const PATHS = ["/bookings", "/bookings/appeals", "/bookings/reversals", "/loyalty"];

const MESSAGES: Record<string, string> = {
  INVALID_BOOKING_STATE: "This reservation can no longer be changed in its current state.",
  REFERENCE_IN_USE: "Another live booking already uses this supplier reference.",
  REMINDER_TOO_SOON: "A reminder was already sent in the last 24 hours.",
  CORRECTED_AMOUNT_NOT_ALLOWED: "A corrected amount only applies when the amount does not match.",
  APPEAL_NOT_OPEN: "This appeal is not open any more.",
  APPEAL_NEEDS_EVIDENCE_FIRST: "This appeal is waiting for the agent's evidence.",
  INVALID_AMOUNT: "The amount is outside the allowed range.",
  SHORTFALL_NOT_OPEN: "This reversal was already closed.",
};

type BulkResult = { results: { id: string; ok: boolean; awardedMiles?: number; error?: string }[]; summary: { approved: number; failed: number; milesAwarded: number } };

/** Confirm reservations on the supplier's behalf. Per-id failures come back as one readable error. */
export async function approveBookings(
  ids: string[],
  reason: string,
  idempotencyKey: string,
): Promise<ActionResult<{ approved: number; miles: number }>> {
  const res = await runAction(
    () => api<BulkResult>("/admin/booking-claims/bulk-approve", { method: "POST", body: { ids, reason }, idempotencyKey }).then((r) => r.data),
    PATHS,
    MESSAGES,
  );
  if (!res.ok) return res;
  const { summary, results } = res.data;
  if (summary.failed > 0 && summary.approved === 0) {
    const first = results.find((r) => !r.ok)?.error ?? "Could not approve.";
    return { ok: false, error: first.replace(/^[A-Z_]+:\s*/, "") };
  }
  return { ok: true, data: { approved: summary.approved, miles: summary.milesAwarded } };
}

export async function requestCorrection(id: string, reasonCode: string, details: string, correctedAmountEur?: number) {
  return runAction(
    () =>
      api(`/admin/booking-claims/${id}/request-correction`, {
        method: "POST",
        body: {
          reasonCode,
          details: details || undefined,
          ...(reasonCode === "value_mismatch" && correctedAmountEur ? { correctedAmountMinor: Math.round(correctedAmountEur * 100) } : {}),
        },
      }),
    PATHS,
    MESSAGES,
  );
}

export async function rejectBooking(id: string, reason: string) {
  return runAction(
    () => api(`/booking-claims/${id}/reject`, { method: "POST", body: { reasonCode: "other", details: reason } }),
    PATHS,
    MESSAGES,
  );
}

export async function remindSupplier(id: string) {
  return runAction(() => api(`/admin/booking-claims/${id}/remind`, { method: "POST", body: {} }), PATHS, MESSAGES);
}

export type AppealDecision = "for_agent" | "for_supplier" | "custom";

export async function decideAppeal(id: string, decision: AppealDecision, note: string, awardedAmount?: number) {
  return runAction(
    () =>
      api(`/admin/appeals/${id}`, {
        method: "PATCH",
        body: { decision, decisionNote: note, ...(decision === "custom" ? { awardedAmountMinor: Math.round((awardedAmount ?? 0) * 100) } : {}) },
      }),
    PATHS,
    MESSAGES,
  );
}

export async function requestAppealEvidence(id: string, question: string) {
  return runAction(() => api(`/admin/appeals/${id}/request-evidence`, { method: "POST", body: { question } }), PATHS, MESSAGES);
}

/** Closes the open shortfall behind a reversal. */
export async function processReversal(shortfallId: string) {
  return runAction(
    () => api(`/admin/shortfalls/${shortfallId}/resolve`, { method: "POST", body: { resolution: "write_off" } }),
    PATHS,
    MESSAGES,
  );
}
