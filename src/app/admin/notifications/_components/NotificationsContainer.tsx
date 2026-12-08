"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { Can } from "@/hooks/can";
import { pageInfo, type PageParams } from "@/lib/paging";
import { useGetAnnouncementsQuery } from "@/redux/api/notificationsApi";
import { AnnouncementList } from "./announcement-list";
import { toAnnouncement } from "./mappers";

export default function NotificationsContainer({ paging }: { paging: PageParams }) {
  const { data, isLoading, isError, error, refetch } = useGetAnnouncementsQuery(paging);
  const rows = useMemo(() => (data ? data.data.map(toAnnouncement) : []), [data]);

  return (
    <>
      <PageMeta
        title="Notifications"
        subtitle="Announcements sent to agents and suppliers"
        actions={
          <Can permission="notifications.write">
            <LinkButton href="/admin/notifications/compose">
              <Plus size={16} /> <span className="hidden sm:inline">New announcement</span>
            </LinkButton>
          </Can>
        }
      />
      {isLoading ? (
        <PageSkeleton />
      ) : isError || !data ? (
        <ErrorState error={error} onRetry={refetch} />
      ) : (
        <PageBody>
          <AnnouncementList rows={rows} total={Number(data.meta?.total ?? rows.length)} />
          <ServerPager info={pageInfo(data.meta, paging, rows.length)} noun="announcements" />
        </PageBody>
      )}
    </>
  );
}
