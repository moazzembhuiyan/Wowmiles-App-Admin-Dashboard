"use server";

import { api } from "@/lib/api";
import { runAction, type ActionResult } from "@/features/admin/action-kit";
import { changePassword } from "@/features/auth/backend";
import { clearSession, getSession, saveSession } from "@/features/auth/session";
import { getActiveConfig, type Booking, type ProgramConfig } from "./api";

type Edit = (c: ProgramConfig) => Pick<Partial<ProgramConfig>, "tiers"> & { booking?: Partial<Booking> };

/**
 * Programme rules are versioned. A change creates a draft from the full active values (omitted fields
 * would fall back to defaults), applies the edit, then activates it. It affects new activity only.
 */
async function publishConfig(edit: Edit) {
  const active = await getActiveConfig();
  const change = edit(active);
  const { data: draft } = await api<{ _id: string }>("/admin/program-config", {
    method: "POST",
    body: {
      milesPerEur: active.milesPerEur,
      statusPointsPerMile: active.statusPointsPerMile,
      tiers: change.tiers ?? active.tiers,
      booking: { ...active.booking, ...change.booking },
      redemption: active.redemption,
      note: "Updated from Settings",
    },
  });
  await api(`/admin/program-config/${draft._id}/activate`, { method: "POST" });
}

const PATHS = ["/settings", "/settings/categories"];

/** Gold and Platinum starting points. Silver stays at 0; each tier ends one point before the next begins. */
export async function saveTierThresholds(thresholds: Record<string, number>): Promise<ActionResult> {
  return runAction(
    () =>
      publishConfig((c) => {
        const starts = c.tiers.map((t, i) => (i === 0 ? 0 : (thresholds[t.key] ?? t.minPoints)));
        return {
          tiers: c.tiers.map((t, i) => ({
            ...t,
            minPoints: starts[i],
            maxPoints: i === c.tiers.length - 1 ? null : starts[i + 1] - 1,
          })),
        };
      }),
    PATHS,
  );
}

export async function saveBookingRules(rules: {
  minValueEurMinor: number;
  registrationWindowDays: number;
  duplicateWindowDays: number;
}): Promise<ActionResult> {
  return runAction(() => publishConfig(() => ({ booking: rules })), PATHS);
}

/** `PUT /users/me`. The name is also kept in the session so the shell shows it straight away. */
export async function saveProfileName(name: string): Promise<ActionResult> {
  const result = await runAction(() => api("/users/me", { method: "PUT", body: { name } }), ["/settings/profile"]);
  if (result.ok) {
    const session = await getSession();
    if (session) await saveSession({ ...session, name });
  }
  return result;
}

/** Changing the password ends every session on the backend, so this one is closed too. */
export async function changeOwnPassword(currentPassword: string, password: string): Promise<ActionResult<{ signInPath: string }>> {
  const session = await getSession();
  if (!session) return { ok: false, error: "Your session has ended. Sign in again." };
  const result = await changePassword(session, currentPassword, password);
  if ("error" in result) return { ok: false, error: result.error };
  await clearSession();
  return { ok: true, data: { signInPath: "/login" } };
}
