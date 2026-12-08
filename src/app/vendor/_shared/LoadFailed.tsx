"use client";

import { Button } from "@/components/ui";
import { parseApiError } from "@/utils/customMessage";

/** Shown in place of a page when its API call failed; same frame as the OLD route error state. */
export function LoadFailed({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { message, code } = parseApiError(error, "This page could not be loaded. Try again, or go back to the start.");
  const denied = code === "HTTP_403";
  return (
    <div role="alert" className="mx-auto flex max-w-[480px] flex-col items-center px-4 py-24 text-center">
      <h1 className="text-[24px] font-semibold leading-8 text-ink">{denied ? "No access" : "Something went wrong"}</h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">{message}</p>
      {onRetry && (
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button variant="primary" size="lg" onClick={() => onRetry()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
