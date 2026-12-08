"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { useGetMyProfileQuery } from "@/redux/api/authApi";
import { ProfileSettings } from "./profile-settings";

export default function ProfileContainer() {
  const { data, isLoading, isError, error, refetch } = useGetMyProfileQuery();

  if (isLoading || isError || !data)
    return (
      <>
        <PageMeta title="Settings" subtitle="Programme rules and your own account" />
        {isLoading ? <PageSkeleton /> : <ErrorState error={error} onRetry={refetch} />}
      </>
    );
  return <ProfileSettings key={data.data.id} name={data.data.name} email={data.data.email ?? ""} />;
}
