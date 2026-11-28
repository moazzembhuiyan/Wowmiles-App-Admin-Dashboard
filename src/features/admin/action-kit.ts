import { revalidatePath } from "next/cache";
import { ApiError } from "@/lib/api";

export type ActionResult<T = undefined> = ({ ok: true } & (T extends undefined ? object : { data: T })) | { ok: false; error: string };

/** Readable messages for codes every admin write can return. Area actions add their own on top. */
export const COMMON_MESSAGES: Record<string, string> = {
  ADMIN_READ_ONLY: "Your role has read-only access.",
  ADMIN_PERMISSION_DENIED: "Your role cannot do this.",
  HTTP_404: "This item no longer exists.",
  HTTP_409: "This was changed by someone else. Refresh and try again.",
};

/**
 * Runs a backend write inside a server action. Returns `{ ok: false, error }` with a readable message
 * for `ApiError`, revalidates `paths` on success, rethrows anything unexpected.
 */
export async function runAction<T = undefined>(
  call: () => Promise<T>,
  paths: string[],
  messages: Record<string, string> = {},
): Promise<ActionResult<T>> {
  try {
    const data = await call();
    for (const p of paths) revalidatePath(p);
    return { ok: true, data } as ActionResult<T>;
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, error: messages[e.code] ?? COMMON_MESSAGES[e.code] ?? e.message } as ActionResult<T>;
    throw e;
  }
}
