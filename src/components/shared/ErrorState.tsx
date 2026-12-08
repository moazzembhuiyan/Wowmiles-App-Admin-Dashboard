"use client";

import { Button, Result } from "antd";
import { parseApiError } from "@/utils/customMessage";

/** Shown in place of a page section when its API call failed. */
export default function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const { message, code } = parseApiError(error, "This page could not be loaded.");
  const permission = code === "ADMIN_PERMISSION_DENIED" || code === "ADMIN_READ_ONLY" || code === "HTTP_403";
  return (
    <Result
      status={permission ? "403" : "warning"}
      title={permission ? "No access" : "Could not load this page"}
      subTitle={message}
      extra={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  );
}
