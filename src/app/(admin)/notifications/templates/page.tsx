import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { listTemplates } from "@/features/admin/notifications/api";
import { TemplateList } from "@/features/admin/notifications/components/template-list";

export default async function TemplatesPage() {
  const { rows, total } = await listTemplates();
  return (
    <>
      <PageMeta title="Notifications" subtitle="The wording of messages that go out automatically" />
      <PageBody>
        <TemplateList rows={rows} total={total} />
      </PageBody>
    </>
  );
}
