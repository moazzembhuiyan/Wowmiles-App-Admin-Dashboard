import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { CommissionsList } from "@/features/vendor/commissions/components/commissions-list";

export const metadata: Metadata = { title: "Commissions" };

export default function CommissionsPage() {
  return (
    <>
      <PageMeta
        title="Commissions"
        subtitle="What you owe Beverly for the miles your bookings earned"
        actions={
          <LinkButton href="/vendor/commissions/fund" size="lg">
            <Plus size={16} />
            Loyalty fund
          </LinkButton>
        }
      />
      <PageBody>
        <CommissionsList />
      </PageBody>
    </>
  );
}
