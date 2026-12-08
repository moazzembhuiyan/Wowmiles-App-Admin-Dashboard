"use client";

import { Button } from "@/components/ui";
import { parseApiError } from "@/utils/customMessage";

/**
 * Shown in place of a page when its RTK Query call failed. Same frame as the route error states
 * (components/layout/route-states.tsx), with the backend's own message.
 */
export default function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { status, code, message } = parseApiError(error, "This page could not be loaded. Try again.");
  const forbidden = status === 403 || code === "ADMIN_PERMISSION_DENIED" || code === "ADMIN_READ_ONLY";
  const missing = status === 404;
  const title = forbidden ? "No access" : missing ? "Not found" : "Something went wrong";
  const text = missing ? "The record you are looking for does not exist or was removed." : message;

  return (
    <div role="alert" className="mx-auto flex max-w-[480px] flex-col items-center px-4 py-24 text-center">
      <h1 className="text-[24px] font-semibold leading-8 text-ink">{title}</h1>
      <p className="mt-2 text-[15px] leading-6 text-ink-tertiary">{text}</p>
      {onRetry && !forbidden && !missing && (
        <div className="mt-6">
          <Button variant="primary" size="lg" onClick={() => onRetry()}>
            Try again
          </Button>
        </div>
      )}
    </div>
  );
}
