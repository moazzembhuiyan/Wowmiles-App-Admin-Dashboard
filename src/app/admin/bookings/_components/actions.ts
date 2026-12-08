"use client";

import { parseApiError } from "@/utils/customMessage";
import {
  useBulkApproveBookingsMutation,
  useDecideAppealMutation,
  useProcessReversalMutation,
  useRejectBookingMutation,
  useRemindSupplierMutation,
  useRequestAppealEvidenceMutation,
  useRequestBookingCorrectionMutation,
  type AppealDecisionKind,
} from "@/redux/api/bookingsApi";

export type ActionResult<T = undefined> =
  | ({ ok: true } & (T extends undefined ? object : { data: T }))
  | { ok: false; error: string };

/** Readable messages for codes every admin write can return. */
const COMMON_MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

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

export function failure(e: unknown, messages: Record<string, string> = MESSAGES): { ok: false; error: string } {
  const { code, message } = parseApiError(e);
  return { ok: false, error: messages[code] ?? COMMON_MESSAGES[code] ?? message };
}

async function run(call: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    return failure(e);
  }
}

export type AppealDecision = AppealDecisionKind;

/** The old server actions, as RTK Query mutations with the same signatures and results. */
export function useBookingActions() {
  const [bulkApprove] = useBulkApproveBookingsMutation();
  const [correction] = useRequestBookingCorrectionMutation();
  const [reject] = useRejectBookingMutation();
  const [remind] = useRemindSupplierMutation();
  const [decide] = useDecideAppealMutation();
  const [askEvidence] = useRequestAppealEvidenceMutation();
  const [resolve] = useProcessReversalMutation();

  /** Confirm reservations on the supplier's behalf. Per-id failures come back as one readable error. */
  const approveBookings = async (
    ids: string[],
    reason: string,
    idempotencyKey: string,
  ): Promise<ActionResult<{ approved: number; miles: number }>> => {
    try {
      const { summary, results } = (await bulkApprove({ ids, reason, idempotencyKey }).unwrap()).data;
      if (summary.failed > 0 && summary.approved === 0) {
        const first = results.find((r) => !r.ok)?.error ?? "Could not approve.";
        return { ok: false, error: first.replace(/^[A-Z_]+:\s*/, "") };
      }
      return { ok: true, data: { approved: summary.approved, miles: summary.milesAwarded } };
    } catch (e) {
      return failure(e);
    }
  };

  const requestCorrection = (id: string, reasonCode: string, details: string, correctedAmountEur?: number) =>
    run(() =>
      correction({
        id,
        reasonCode,
        details: details || undefined,
        ...(reasonCode === "value_mismatch" && correctedAmountEur
          ? { correctedAmountMinor: Math.round(correctedAmountEur * 100) }
          : {}),
      }).unwrap(),
    );

  const rejectBooking = (id: string, reason: string) => run(() => reject({ id, reason }).unwrap());

  const remindSupplier = (id: string) => run(() => remind(id).unwrap());

  const decideAppeal = (id: string, decision: AppealDecision, note: string, awardedAmount?: number) =>
    run(() =>
      decide({
        id,
        decision,
        decisionNote: note,
        ...(decision === "custom" ? { awardedAmountMinor: Math.round((awardedAmount ?? 0) * 100) } : {}),
      }).unwrap(),
    );

  const requestAppealEvidence = (id: string, question: string) => run(() => askEvidence({ id, question }).unwrap());

  /** Closes the open shortfall behind a reversal. */
  const processReversal = (shortfallId: string) => run(() => resolve(shortfallId).unwrap());

  return {
    approveBookings,
    requestCorrection,
    rejectBooking,
    remindSupplier,
    decideAppeal,
    requestAppealEvidence,
    processReversal,
  };
}
