"use server";

import { revalidatePath } from "next/cache";
import { api } from "@/lib/api";
import { run, runData } from "../action";
import type { RejectInput } from "./types";

const MESSAGES: Record<string, string> = {
  INVALID_BOOKING_STATE: "This reservation has already been decided.",
  BOOKING_NOT_FOUND: "This reservation no longer exists.",
  REFERENCE_IN_USE: "Another reservation already uses this booking reference.",
};

async function decide(claimId: string, action: "approve" | "reject", body: object) {
  const result = await run(() => api(`/booking-claims/${claimId}/${action}`, { method: "POST", body }), MESSAGES);
  if (result.ok) {
    revalidatePath("/vendor/reservations");
    revalidatePath("/vendor");
  }
  return result;
}

export async function confirmReservation(claimId: string, note: string) {
  return decide(claimId, "approve", note.trim() ? { note: note.trim() } : {});
}

export async function rejectReservation(claimId: string, input: RejectInput) {
  return decide(claimId, "reject", {
    reasonCode: input.reasonCode,
    ...(input.details.trim() ? { details: input.details.trim() } : {}),
    ...(input.evidence ? { evidence: [input.evidence] } : {}),
    ...(input.reasonCode === "value_mismatch" && input.correctAmount ? { correctAmount: input.correctAmount } : {}),
  });
}

type BulkResult = { results: { id: string; ok: boolean; error?: string }[] };

/** Confirms several reservations at once. The backend decides each id on its own and reports per id. */
export async function confirmReservations(claimIds: string[]) {
  const result = await runData(
    () => api<BulkResult>("/supplier/booking-claims/bulk-approve", { method: "POST", body: { ids: claimIds } }).then((r) => r.data.results),
    MESSAGES,
  );
  if (result.ok) {
    revalidatePath("/vendor/reservations");
    revalidatePath("/vendor");
  }
  return result;
}
