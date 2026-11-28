import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getDashboard, getPartnerHeader } from "@/features/vendor/dashboard/api";
import { VendorDashboard } from "@/features/vendor/dashboard/components/vendor-dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default async function VendorHomePage() {
  const [data, header] = await Promise.all([getDashboard(), getPartnerHeader()]);
  return (
    <>
      <PageMeta title={header.title} subtitle={header.subtitle} />
      <VendorDashboard data={data} />
    </>
  );
}
