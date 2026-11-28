import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton } from "@/components/ui";
import { VendorList } from "@/features/admin/vendors/components/vendor-list";
import { TOTAL_VENDORS } from "@/features/admin/vendors/data/vendors";

export const metadata: Metadata = { title: "Vendors" };

export default function VendorsPage() {
  return (
    <>
      <PageMeta
        title="Vendors"
        subtitle={`${TOTAL_VENDORS} active · commission rates and subscriptions`}
        actions={
          <Can permission="vendors.write">
            <LinkButton href="/vendors/new">
            <Plus size={16} />
            <span className="hidden sm:inline">Add vendor</span>
          </LinkButton>
          </Can>
        }
      />
      <VendorList />
    </>
  );
}
