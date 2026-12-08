"use client";

import {
  useApproveSupplierClaimMutation,
  useBulkApproveSupplierClaimsMutation,
  useRejectSupplierClaimMutation,
} from "@/redux/api/vendor/reservationsApi";
import { run, runData } from "../../_shared/action";
import type { RejectInput } from "./types";

const MESSAGES: Record<string, string> = {
  INVALID_BOOKING_STATE: "This reservation has already been decided.",
  BOOKING_NOT_FOUND: "This reservation no longer exists.",
  REFERENCE_IN_USE: "Another reservation already uses this booking reference.",
};

/** The OLD reservation server actions, as RTK Query mutations with the same `ActionResult` contract. */
export function useReservationActions() {
  const [approve] = useApproveSupplierClaimMutation();
  const [reject] = useRejectSupplierClaimMutation();
  const [bulkApprove] = useBulkApproveSupplierClaimsMutation();

  const confirmReservation = (claimId: string, note: string) =>
    run(() => approve({ id: claimId, note: note.trim() || undefined }).unwrap(), MESSAGES);

  const rejectReservation = (claimId: string, input: RejectInput) =>
    run(
      () =>
        reject({
          id: claimId,
          body: {
            reasonCode: input.reasonCode,
            ...(input.details.trim() ? { details: input.details.trim() } : {}),
            ...(input.evidence ? { evidence: [input.evidence] } : {}),
            ...(input.reasonCode === "value_mismatch" && input.correctAmount ? { correctAmount: input.correctAmount } : {}),
          },
        }).unwrap(),
      MESSAGES,
    );

  /** Confirms several reservations at once. The backend decides each id on its own and reports per id. */
  const confirmReservations = (claimIds: string[]) =>
    runData(() => bulkApprove(claimIds).unwrap().then((r) => r.data.results), MESSAGES);

  return { confirmReservation, rejectReservation, confirmReservations };
}
