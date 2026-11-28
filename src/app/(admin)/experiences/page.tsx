import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { ProviderList } from "@/features/admin/experiences/components/provider-list";

export const metadata: Metadata = { title: "Experiences" };

export default function ExperiencesPage() {
  return (
    <>
      <PageMeta
        title="Experience providers"
        subtitle="Listings, availability and redemptions to confirm"
        actions={
          <LinkButton href="/experiences/new">
            <Plus size={17} />
            Add provider
          </LinkButton>
        }
      />
      <PageBody>
        <ProviderList />
      </PageBody>
    </>
  );
}
