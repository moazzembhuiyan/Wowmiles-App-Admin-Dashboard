import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listProviders } from "@/features/admin/experiences/api";
import { ProviderList } from "@/features/admin/experiences/components/provider-list";

export const metadata: Metadata = { title: "Experiences" };

export default async function ExperiencesPage({ searchParams }: { searchParams: SearchParams }) {
  const { providers, page } = await listProviders(await readPaging(searchParams));
  return (
    <>
      <PageMeta
        title="Experience providers"
        subtitle="Listings, availability and redemptions to confirm"
        actions={
          <Can permission="experiences.write">
            <LinkButton href="/experiences/new">
            <Plus size={17} />
            Add provider
          </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <ProviderList providers={providers} />
        <ServerPager info={page} noun="providers" />
      </PageBody>
    </>
  );
}
