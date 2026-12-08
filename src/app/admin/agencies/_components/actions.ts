"use client";

import { useUpdateKycStatusMutation, useUpdateUserStatusMutation } from "@/redux/api/agenciesApi";
import { parseApiError } from "@/utils/customMessage";

export type ActionResult = { ok: true } | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  KYC_ALREADY_APPROVED: "This agency is already approved, so it can only be rejected.",
  REASON_REQUIRED: "A reason is required.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

async function run(call: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    const { code, message } = parseApiError(e);
    return { ok: false, error: MESSAGES[code] ?? message };
  }
}

/** The agency and consultant writes, as `{ ok, error }` results. RTK Query refetches the lists afterwards. */
export function useAgencyActions() {
  const [kyc] = useUpdateKycStatusMutation();
  const [user] = useUpdateUserStatusMutation();

  const suspendConsultant = (id: string, reason: string) => run(() => user({ id, body: { status: "blocked", reason } }).unwrap());
  const reinstateConsultant = (id: string) => run(() => user({ id, body: { status: "active" } }).unwrap());

  return {
    approveAgency: (id: string) => run(() => kyc({ id, body: { status: "approved" } }).unwrap()),
    rejectAgency: (id: string, reason: string) => run(() => kyc({ id, body: { status: "rejected", rejectedReason: reason } }).unwrap()),
    requestAgencyDocument: (id: string, note: string) => run(() => kyc({ id, body: { status: "needs_document", note } }).unwrap()),
    suspendConsultant,
    reinstateConsultant,
    suspendAgency: suspendConsultant,
    unsuspendAgency: reinstateConsultant,
  };
}
