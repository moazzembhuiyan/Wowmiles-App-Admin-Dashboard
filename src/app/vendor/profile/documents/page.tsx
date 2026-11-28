import type { Metadata } from "next";
import { DocumentsList } from "@/features/vendor/profile/components/documents-list";

export const metadata: Metadata = { title: "Documents" };

export default function VendorDocumentsPage() {
  return <DocumentsList />;
}
