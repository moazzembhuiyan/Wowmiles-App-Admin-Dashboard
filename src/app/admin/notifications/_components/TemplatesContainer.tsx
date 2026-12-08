"use client";

import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetNotificationTemplatesQuery } from "@/redux/api/notificationsApi";
import { toTemplate } from "./mappers";
import { TemplateList } from "./template-list";

export default function TemplatesContainer() {
  const { data, isLoading, isError, error, refetch } = useGetNotificationTemplatesQuery();
  const rows = useMemo(() => (data ? data.data.map(toTemplate) : []), [data]);

  return (
    <>
      <PageMeta title="Notifications" subtitle="The wording of messages that go out automatically" />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <PageBody>
          <TemplateList rows={rows} total={rows.length} />
        </PageBody>
      )}
    </>
  );
}
