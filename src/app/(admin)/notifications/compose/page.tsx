import { PageMeta } from "@/components/layout/page-meta";
import { ComposeForm } from "@/features/admin/notifications/components/compose-form";

export default function ComposePage() {
  return (
    <>
      <PageMeta title="New announcement" subtitle="Who sees it, where it appears and when it goes" />
      <ComposeForm />
    </>
  );
}
