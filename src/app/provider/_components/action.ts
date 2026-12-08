import { parseApiError } from "@/utils/customMessage";

/** Result of a write: never throws for backend errors, so the UI can show the message. */
export type ActionResult = { ok: true } | { ok: false; error: string };
export type ActionData<T> = { ok: true; data: T } | { ok: false; error: string };

/** Messages shared by every provider write; callers add their own codes on top. */
const COMMON: Record<string, string> = {
  IDEMPOTENCY_KEY_REUSED: "This request was already sent with different details. Reload and try again.",
  ADMIN_READ_ONLY: "Your role has read-only access.",
};

export function messageFor(e: unknown, messages: Record<string, string> = {}): string {
  const { code, message } = parseApiError(e);
  return messages[code] ?? COMMON[code] ?? message;
}

/** Run a backend write (an RTK mutation's `.unwrap()`) and turn its error into a readable result. */
export async function run(call: () => Promise<unknown>, messages: Record<string, string> = {}): Promise<ActionResult> {
  try {
    await call();
    return { ok: true };
  } catch (e) {
    return { ok: false, error: messageFor(e, messages) };
  }
}

/** Same as `run`, but returns the call's result. */
export async function runData<T>(call: () => Promise<T>, messages: Record<string, string> = {}): Promise<ActionData<T>> {
  try {
    return { ok: true, data: await call() };
  } catch (e) {
    return { ok: false, error: messageFor(e, messages) };
  }
}

export const shortDate = (iso: string | null | undefined) =>
  iso ? new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }) : "";

/** True for an RTK Query error with one of the given HTTP statuses. */
export const hasStatus = (error: unknown, ...statuses: number[]) =>
  statuses.includes((error as { status?: unknown } | undefined)?.status as number);
