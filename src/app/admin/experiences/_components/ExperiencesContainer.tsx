"use client";

import { useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { Can } from "@/hooks/can";
import { pageInfo } from "@/lib/paging";
import { useGetAdminProvidersQuery } from "@/redux/api/experiencesApi";
import { toProvider } from "./mappers";
import { ProviderList } from "./provider-list";
import { pagingFrom } from "./read-paging";

export default function ExperiencesContainer() {
  const params = useSearchParams();
  const paging = pagingFrom(params);
  const { data, isLoading, isError, error, refetch } = useGetAdminProvidersQuery(paging);

  const mapped = useMemo(() => {
    if (!data) return null;
    return { providers: data.data.map(toProvider), page: pageInfo(data.meta, paging, data.data.length) };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [data]);

  const meta = (
    <PageMeta
      title="Experience providers"
      subtitle="Listings, availability and redemptions to confirm"
      actions={
        <Can permission="experiences.write">
          <LinkButton href="/admin/experiences/new">
            <Plus size={17} />
            Add provider
          </LinkButton>
        </Can>
      }
    />
  );

  if (isLoading)
    return (
      <>
        {meta}
        <PageSkeleton />
      </>
    );
  if (isError || !mapped)
    return (
      <>
        {meta}
        <ErrorState error={error} onRetry={refetch} />
      </>
    );

  return (
    <>
      {meta}
      <PageBody>
        <ProviderList providers={mapped.providers} />
        <ServerPager info={mapped.page} noun="providers" />
      </PageBody>
    </>
  );
}
