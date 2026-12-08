import type { Metadata } from "next";
import VendorDashboardContainer from "./_components/VendorDashboardContainer";

export const metadata: Metadata = { title: "Dashboard" };

export default function VendorHomePage() {
  return <VendorDashboardContainer />;
}
