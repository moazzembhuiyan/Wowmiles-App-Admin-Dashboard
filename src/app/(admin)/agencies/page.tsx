import type { Metadata } from "next";
import { AgencyDirectory } from "@/features/admin/agencies/components/agency-directory";

export const metadata: Metadata = { title: "Agencies" };

export default function AgenciesPage() {
  return <AgencyDirectory />;
}
