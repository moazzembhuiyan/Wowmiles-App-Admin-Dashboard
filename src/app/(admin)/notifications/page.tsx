import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listAnnouncements } from "@/features/admin/notifications/api";
import { AnnouncementList } from "@/features/admin/notifications/components/announcement-list";

export const metadata: Metadata = { title: "Notifications" };

export default async function NotificationsPage({ searchParams }: { searchParams: SearchParams }) {
  const { rows, total, page } = await listAnnouncements(await readPaging(searchParams));
  return (
    <>
      <PageMeta
        title="Notifications"
        subtitle="Announcements sent to agents and suppliers"
        actions={
          <Can permission="notifications.write">
            <LinkButton href="/notifications/compose">
              <Plus size={16} /> <span className="hidden sm:inline">New announcement</span>
            </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <AnnouncementList rows={rows} total={total} />
        <ServerPager info={page} noun="announcements" />
      </PageBody>
    </>
  );
}
