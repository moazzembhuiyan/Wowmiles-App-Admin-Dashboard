"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody, ServerPager } from "@/components/ui";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetAuditEventsQuery } from "@/redux/api/auditApi";
import { useGetTeamQuery } from "@/redux/api/teamApi";
import { AuditLogView } from "./audit-log-view";
import { toAuditEntry, toAuditTotals } from "./mappers";

type Props = { paging: PageParams; group?: string; actor?: string };

export default function AuditLogContainer({ paging, group, actor }: Props) {
  const validActor = actor && /^[0-9a-f]{24}$/i.test(actor) ? actor : undefined;
  const { data, isLoading, isError, error, refetch } = useGetAuditEventsQuery({ ...paging, group, actor: validActor });
  // Roles that cannot view the team get an error here; the filter then only offers "Everyone".
  const team = useGetTeamQuery();

  const entries = useMemo(() => (data ? data.data.map(toAuditEntry) : []), [data]);
  const people = useMemo(() => {
    const members = team.data?.data ?? [];
    return members.map((m) => ({
      id: m.id,
      name: members.filter((x) => x.name === m.name).length > 1 ? `${m.name} (${m.email})` : m.name,
    }));
  }, [team.data]);

  if (isLoading || isError || !data)
    return (
      <>
        <PageMeta title="Audit log" subtitle="Every change to a balance, a rate or an account" />
        {isLoading ? <PageSkeleton /> : <ErrorState error={error} onRetry={refetch} />}
      </>
    );

  return (
    <>
      <AuditLogView
        auditEntries={entries}
        auditTotals={toAuditTotals(data.meta, entries.length)}
        group={group}
        actor={actor}
        people={people}
      />
      <PageBody className="pt-0">
        <ServerPager info={pageInfo(data.meta, paging, entries.length)} noun="entries" />
      </PageBody>
    </>
  );
}
