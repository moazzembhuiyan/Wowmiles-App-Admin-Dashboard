import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { AnnouncementList } from "@/features/admin/notifications/components/announcement-list";

export default function NotificationsPage() {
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
        <AnnouncementList />
      </PageBody>
    </>
  );
}
