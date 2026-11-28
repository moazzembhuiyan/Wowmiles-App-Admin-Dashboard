import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { TemplateList } from "@/features/admin/notifications/components/template-list";

export default function TemplatesPage() {
  return (
    <>
      <PageMeta
        title="Notifications"
        subtitle="Reusable wording for the messages that go out automatically"
        actions={
          <Can permission="notifications.write">
            <LinkButton href="/notifications/compose">
            <Plus size={16} /> <span className="hidden sm:inline">New template</span>
          </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <TemplateList />
      </PageBody>
    </>
  );
}
