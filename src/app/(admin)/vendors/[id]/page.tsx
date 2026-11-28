import { notFound } from "next/navigation";
import { VendorDetail } from "@/features/admin/vendors/components/vendor-detail";
import { VendorReview } from "@/features/admin/vendors/components/vendor-review";
import { getVendor } from "@/features/admin/vendors/data/vendors";

export default async function VendorPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const vendor = getVendor(id);
  if (!vendor) notFound();
  // Vendors still awaiting verification open the review screen.
  return vendor.status === "Under review" ? <VendorReview vendor={vendor} /> : <VendorDetail vendor={vendor} />;
}
