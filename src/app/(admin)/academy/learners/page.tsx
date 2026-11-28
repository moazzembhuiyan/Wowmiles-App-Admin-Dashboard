import { PageMeta } from "@/components/layout/page-meta";
import { PageBody } from "@/components/ui";
import { LearnersList } from "@/features/admin/academy/components/learners-list";

export default function LearnersPage() {
  return (
    <>
      <PageMeta title="Learner progress" subtitle="Who has completed what, and what it paid" />
      <PageBody>
        <LearnersList />
      </PageBody>
    </>
  );
}
