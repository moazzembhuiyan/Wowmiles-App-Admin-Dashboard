"use server";

import { revalidatePath } from "next/cache";
import { ApiError, api } from "@/lib/api";
import { toAdminRole } from "./api";
import type { RoleName } from "./data/team";

export type ActionResult = { ok: true } | { ok: false; error: string };

const MESSAGES: Record<string, string> = {
  EMAIL_IN_USE: "That email already has an account.",
  LAST_ADMINISTRATOR: "There must be at least one active administrator.",
  CANNOT_CHANGE_OWN_ROLE: "You cannot change your own role.",
  CANNOT_SUSPEND_SELF: "You cannot suspend yourself.",
  INVITE_NOT_PENDING: "This invite is no longer pending.",
  CANNOT_REMOVE_SELF: "You cannot remove yourself.",
  INVITE_PENDING: "Revoke the invite instead of removing this person.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
};

async function run(call: () => Promise<unknown>): Promise<ActionResult> {
  try {
    await call();
    revalidatePath("/team");
    return { ok: true };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, error: MESSAGES[e.code] ?? e.message };
    throw e;
  }
}

export async function inviteMember(name: string, email: string, role: RoleName, idempotencyKey: string) {
  return run(() =>
    api("/admin/team/invite", { method: "POST", body: { name, email, adminRole: toAdminRole(role) }, idempotencyKey }),
  );
}

export async function changeMemberRole(id: string, role: RoleName) {
  return run(() => api(`/admin/team/${id}`, { method: "PATCH", body: { adminRole: toAdminRole(role) } }));
}

export async function suspendMember(id: string, reason: string) {
  return run(() => api(`/admin/team/${id}/suspend`, { method: "POST", body: { reason } }));
}

export async function reinstateMember(id: string) {
  return run(() => api(`/admin/team/${id}/reinstate`, { method: "POST" }));
}

export async function revokeInvite(id: string) {
  return run(() => api(`/admin/team/${id}/invite`, { method: "DELETE" }));
}

export async function removeMember(id: string) {
  return run(async () => {
    try {
      await api(`/admin/team/${id}`, { method: "DELETE" });
    } catch (e) {
      // Servers without the route answer 404 with no machine code.
      if (e instanceof ApiError && e.status === 404 && e.code.startsWith("HTTP_")) {
        throw new ApiError(404, "NOT_AVAILABLE", "Removing members is not available on this server yet.");
      }
      throw e;
    }
  });
}
