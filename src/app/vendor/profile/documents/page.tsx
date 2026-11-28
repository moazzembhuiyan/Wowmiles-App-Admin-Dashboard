import type { Metadata } from "next";
import { listDocuments } from "@/features/vendor/profile/api";
import { DocumentsList } from "@/features/vendor/profile/components/documents-list";

export const metadata: Metadata = { title: "Documents" };

export default async function VendorDocumentsPage() {
  return <DocumentsList documents={await listDocuments()} />;
}
