"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetTeamQuery } from "@/redux/api/teamApi";
import { toTeamMember } from "./mappers";
import { TeamView } from "./team-view";

export default function TeamContainer() {
  const { data, isLoading, isError, error, refetch } = useGetTeamQuery();
  const members = useMemo(() => (data ? data.data.map(toTeamMember) : null), [data]);

  if (members) return <TeamView members={members} />;
  return (
    <>
      <PageMeta title="Team & roles" subtitle="Who can sign in to the console, and what they can do" />
      {isLoading || !isError ? <PageSkeleton /> : <ErrorState error={error} onRetry={refetch} />}
    </>
  );
}
