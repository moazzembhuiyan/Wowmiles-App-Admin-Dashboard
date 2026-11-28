import { PageMeta } from "@/components/layout/page-meta";
import { PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { academyCounts, listLearners } from "@/features/admin/academy/api";
import { LearnersList } from "@/features/admin/academy/components/learners-list";

export default async function LearnersPage({ searchParams }: { searchParams: SearchParams }) {
  const [{ learners, page }, counts] = await Promise.all([listLearners(await readPaging(searchParams)), academyCounts()]);
  return (
    <>
      <PageMeta title="Learner progress" subtitle="Who has completed what, and what it paid" />
      <PageBody>
        <LearnersList learners={learners} counts={counts} />
        <ServerPager info={page} noun="learners" />
      </PageBody>
    </>
  );
}
