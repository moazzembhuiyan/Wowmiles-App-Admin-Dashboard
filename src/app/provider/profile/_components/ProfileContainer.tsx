"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetProviderProfileQuery } from "@/redux/api/provider/profileApi";
import { toProfile } from "./mappers";
import { ProfileForm } from "./profile-form";

export default function ProfileContainer() {
  const { data, isError, error, refetch } = useGetProviderProfileQuery();
  const profile = useMemo(() => (data ? toProfile(data.data) : null), [data]);

  if (!profile)
    return (
      <>
        <PageMeta title="Company profile" />
        {isError ? (
          <PageBody>
            <ErrorState error={error} onRetry={refetch} />
          </PageBody>
        ) : (
          <PageSkeleton />
        )}
      </>
    );

  return (
    <>
      <PageMeta title="Company profile" subtitle={`What agents see about ${profile.title}`} />
      <ProfileForm initial={profile.form} account={profile.account} />
    </>
  );
}
