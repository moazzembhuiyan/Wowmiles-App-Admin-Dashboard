import type { Metadata } from "next";
import { ConsultantDirectory } from "@/features/admin/agencies/components/consultant-directory";

export const metadata: Metadata = { title: "Consultants" };

export default function ConsultantsPage() {
  return <ConsultantDirectory />;
}
