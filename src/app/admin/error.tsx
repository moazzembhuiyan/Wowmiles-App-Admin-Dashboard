"use client";

import { RouteError } from "@/components/layout/route-states";

export default function Error({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <RouteError error={error} retry={retry} homeHref="/admin/dashboard" />;
}
