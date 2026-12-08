/**
 * The backend answers `{ success, message, error: [{ path, message }], traceId }` on failure,
 * and puts a machine code at the start of the message: "ADMIN_READ_ONLY: your role...".
 */
type ErrorBody = { message?: string; error?: { path?: string; message: string }[] | string };

export type ParsedApiError = { status: number | string; code: string; message: string };

export function parseApiError(error: unknown, fallback = "Something went wrong. Try again."): ParsedApiError {
  const e = error as { status?: number | string; data?: ErrorBody } | undefined;
  const status = e?.status ?? "UNKNOWN";
  if (status === "FETCH_ERROR") return { status, code: "NETWORK", message: "Could not reach the server. Try again." };
  const raw = e?.data?.message ?? fallback;
  const match = /^([A-Z][A-Z0-9_]{2,}):\s*(.*)$/.exec(raw);
  const details = Array.isArray(e?.data?.error)
    ? e.data.error.map((d) => d.message).filter((m) => m && m !== raw).join(" ")
    : "";
  const message = match ? match[2] : raw;
  return {
    status,
    code: match ? match[1] : `HTTP_${status}`,
    message: details ? `${message} ${details}` : message,
  };
}

export const getApiErrorMessage = (error: unknown, fallback?: string) => parseApiError(error, fallback).message;
