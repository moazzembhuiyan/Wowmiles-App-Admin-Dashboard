"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetTeamPermissionsQuery, useGetTeamQuery } from "@/redux/api/teamApi";
import { toRolePermissions, toTeamMember } from "./mappers";
import { RolesView } from "./roles-view";

export default function RolesContainer() {
  const team = useGetTeamQuery();
  const perms = useGetTeamPermissionsQuery();
  const members = useMemo(() => (team.data ? team.data.data.map(toTeamMember) : null), [team.data]);
  const permissions = useMemo(
    () => (members && perms.data ? toRolePermissions(perms.data.data, members) : null),
    [members, perms.data],
  );

  if (members && permissions) return <RolesView team={members} permissions={permissions} />;
  const failed = team.isError ? team : perms.isError ? perms : null;
  return (
    <>
      <PageMeta title="Team & roles" subtitle="What each role is allowed to do" />
      {failed ? (
        <ErrorState
          error={failed.error}
          onRetry={() => {
            team.refetch();
            perms.refetch();
          }}
        />
      ) : (
        <PageSkeleton />
      )}
    </>
  );
}
