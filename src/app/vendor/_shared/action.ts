import { parseApiError } from "@/utils/customMessage";

/**
 * Port of the OLD `features/vendor/action.ts`. Writes now go through RTK Query mutations;
 * `run(() => mutate(args).unwrap(), MESSAGES)` keeps the OLD `ActionResult` contract, so the
 * OLD components keep their feedback unchanged.
 */
export type ActionResult = { ok: true } | { ok: false; error: string };
export type ActionData<T> = { ok: true; data: T } | { ok: false; error: string };

/** Messages shared by every vendor and provider write; callers add their own codes on top. */
const COMMON: Record<string, string> = {
  IDEMPOTENCY_KEY_REUSED: "This request was already sent with different details. Reload and try again.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
};

export function messageFor(e: unknown, messages: Record<string, string> = {}): string {
  const { code, message } = parseApiError(e, "Request failed");
  return messages[code] ?? COMMON[code] ?? message;
}

/** Run a backend write (an unwrapped mutation) and turn a failure into a readable result. */
export async function run(call: () => Promise<unknown>, messages: Record<string, string> = {}): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: messageFor(e, messages) };
  }
}

/** Same as `run`, but returns the value the call resolved to. */
export async function runData<T>(call: () => Promise<T>, messages: Record<string, string> = {}): Promise<ActionData<T>> {
  try {
    return { ok: true, data: await call() };
  } catch (e) {
    return { ok: false, error: messageFor(e, messages) };
  }
}

/** EUR minor units to whole euros, e.g. 125050 -> 1250.5. */
export const eur = (minor: number) => minor / 100;

/** "3 hours ago" style label for an ISO date. */
export function ago(iso: string | null | undefined): string {
  if (!iso) return "Not yet";
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 2) return "Just now";
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.round(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

/** "28 Nov 2026" for an ISO date. */
export const shortDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";
