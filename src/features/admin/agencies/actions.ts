"use server";

import { runAction } from "@/features/admin/action-kit";
import { api } from "@/lib/api";

const MESSAGES: Record<string, string> = {
  KYC_ALREADY_APPROVED: "This agency is already approved, so it can only be rejected.",
  REASON_REQUIRED: "A reason is required.",
};
const PATHS = ["/agencies", "/agencies/consultants"];

const kycStatus = (id: string, body: Record<string, string>) =>
  runAction(() => api(`/kyc/status/${id}`, { method: "PATCH", body }), PATHS, MESSAGES);

export const approveAgency = async (id: string) => kycStatus(id, { status: "approved" });
export const rejectAgency = async (id: string, reason: string) => kycStatus(id, { status: "rejected", rejectedReason: reason });
export const requestAgencyDocument = async (id: string, note: string) => kycStatus(id, { status: "needs_document", note });

export const suspendConsultant = async (id: string, reason: string) =>
  runAction(() => api(`/users/${id}`, { method: "PATCH", body: { status: "blocked", reason } }), PATHS, MESSAGES);

export const reinstateConsultant = async (id: string) =>
  runAction(() => api(`/users/${id}`, { method: "PATCH", body: { status: "active" } }), PATHS, MESSAGES);

export const suspendAgency = async (userId: string, reason: string) => suspendConsultant(userId, reason);
export const unsuspendAgency = async (userId: string) => reinstateConsultant(userId);
