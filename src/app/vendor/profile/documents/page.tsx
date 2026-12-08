import type { Metadata } from "next";
import DocumentsContainer from "../_components/DocumentsContainer";

export const metadata: Metadata = { title: "Documents" };

export default function VendorDocumentsPage() {
  return <DocumentsContainer />;
}
