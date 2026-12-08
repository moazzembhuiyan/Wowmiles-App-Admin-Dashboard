"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { toProgramConfig, useGetActiveProgramConfigQuery } from "@/redux/api/settingsApi";
import { ProgrammeSettings } from "./programme-settings";

export default function ProgrammeContainer() {
  const { data, isLoading, isError, error, refetch } = useGetActiveProgramConfigQuery();
  const doc = data?.data[0];
  const config = useMemo(() => (doc ? toProgramConfig(doc) : null), [doc]);

  if (isLoading || isError || !config)
    return (
      <>
        <PageMeta title="Settings" subtitle="Programme rules and your own account" />
        {isLoading ? (
          <PageSkeleton />
        ) : (
          <ErrorState error={error ?? { data: { message: "No active programme configuration." } }} onRetry={refetch} />
        )}
      </>
    );
  return <ProgrammeSettings config={config} />;
}
