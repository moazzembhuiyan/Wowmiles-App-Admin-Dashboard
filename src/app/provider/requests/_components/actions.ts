"use client";

import { newIdempotencyKey } from "@/redux/api/baseApi";
import {
  useConfirmProviderRedemptionMutation,
  useDeclineProviderRedemptionMutation,
  useDisputeProviderRedemptionMutation,
  useMarkProviderRedemptionAttendedMutation,
  useRequestProviderRedemptionChangeMutation,
} from "@/redux/api/provider/requestsApi";
import { run } from "@/app/provider/_components/action";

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

export type ConfirmInput = { providerReference: string; meetingPoint: string; bringNotes: string };

/** The request decisions, with the same signatures and messages as the old server actions. */
export function useRequestActions() {
  const [confirm] = useConfirmProviderRedemptionMutation();
  const [decline] = useDeclineProviderRedemptionMutation();
  const [change] = useRequestProviderRedemptionChangeMutation();
  const [attended] = useMarkProviderRedemptionAttendedMutation();
  const [dispute] = useDisputeProviderRedemptionMutation();

  return {
    confirmRequest: (id: string, input: ConfirmInput, idempotencyKey: string) => {
      const body = Object.fromEntries(Object.entries(input).filter(([, v]) => v.trim()));
      return run(() => confirm({ id, body, idempotencyKey: idempotencyKey || newIdempotencyKey() }).unwrap(), MESSAGES);
    },
    rejectRequest: (id: string, reason: string, idempotencyKey: string) =>
      run(() => decline({ id, body: { reason }, idempotencyKey: idempotencyKey || newIdempotencyKey() }).unwrap(), MESSAGES),
    requestChange: (id: string, message: string) => run(() => change({ id, message }).unwrap(), MESSAGES),
    markAttended: (id: string) => run(() => attended(id).unwrap(), MESSAGES),
    openDispute: (id: string, details: string) => run(() => dispute({ id, details }).unwrap(), MESSAGES),
  };
}
