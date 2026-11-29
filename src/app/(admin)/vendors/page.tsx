import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listVendors } from "@/features/admin/vendors/api";
import { VendorList } from "@/features/admin/vendors/components/vendor-list";
import { VENDOR_FILTERS } from "@/features/admin/vendors/types";

export const metadata: Metadata = { title: "Vendors" };

export default async function VendorsPage({ searchParams }: { searchParams: SearchParams }) {
  const raw = (await searchParams).tab;
  const tab = VENDOR_FILTERS.find((f) => f === raw) ?? "All";
  const { vendors, summary, page } = await listVendors(await readPaging(searchParams), tab === "All" ? undefined : tab);
  return (
    <>
      <PageMeta
        title="Vendors"
        subtitle={`${summary.active} active · commission rates and verification`}
        actions={
          <Can permission="vendors.write">
            <LinkButton href="/vendors/new">
              <Plus size={16} />
              <span className="hidden sm:inline">Add vendor</span>
            </LinkButton>
          </Can>
        }
      />
      <VendorList vendors={vendors} summary={summary} tab={tab} total={page.total} />
      <PageBody className="pt-0">
        <ServerPager info={page} noun="vendors" />
      </PageBody>
    </>
  );
}
