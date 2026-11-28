import { notFound } from "next/navigation";
import { getVendor, listVendorDocs, vendorSidebar } from "@/features/admin/vendors/api";
import { VendorDetail } from "@/features/admin/vendors/components/vendor-detail";
import { VendorReview } from "@/features/admin/vendors/components/vendor-review";

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vendor = await getVendor(id);
  if (!vendor) notFound();
  // Vendors still awaiting verification open the review screen.
  if (vendor.status === "Under review") return <VendorReview vendor={vendor} docs={await listVendorDocs(id)} />;
  const side = await vendorSidebar(vendor);
  return <VendorDetail vendor={vendor} versions={side.versions} campaigns={side.campaigns} />;
}
