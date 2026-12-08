"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAuditEventQuery } from "@/redux/api/auditApi";
import { parseApiError } from "@/utils/customMessage";
import { AuditEntryView } from "./audit-entry-view";
import { toAuditEntry } from "./mappers";

export default function AuditEntryContainer({ id }: { id: string }) {
  const { data, isLoading, isError, error, refetch } = useGetAuditEventQuery(id);
  const entry = useMemo(() => (data ? toAuditEntry(data.data) : null), [data]);

  if (entry) return <AuditEntryView entry={entry} />;
  if (isError && parseApiError(error).status === 404)
    return <RouteNotFound homeHref="/admin/audit-log" homeLabel="Back to audit log" />;
  return (
    <>
      <PageMeta title="Audit log" subtitle="Every change to a balance, a rate or an account" />
      {isLoading || !isError ? <PageSkeleton /> : <ErrorState error={error} onRetry={refetch} />}
    </>
  );
}
