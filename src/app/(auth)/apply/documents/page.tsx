import { DocumentsStep } from "@/features/vendor/apply/components/documents-step";
import { vendorPortal } from "@/features/vendor/apply/data/portal";

export const metadata = { title: `Apply: documents | ${vendorPortal.name}` };

export default function ApplyDocumentsPage() {
  return <DocumentsStep />;
}
