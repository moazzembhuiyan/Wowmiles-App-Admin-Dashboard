import type { Metadata } from "next";
import CompanyContainer from "./_components/CompanyContainer";

export const metadata: Metadata = { title: "Company profile" };

export default function VendorProfilePage() {
  return <CompanyContainer />;
}
