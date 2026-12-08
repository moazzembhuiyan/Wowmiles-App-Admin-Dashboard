import DocumentsStepContainer from "../_components/DocumentsStepContainer";
import { vendorPortal } from "../_components/portal";

export const metadata = { title: `Apply: documents | ${vendorPortal.name}` };

export default function ApplyDocumentsPage() {
  return <DocumentsStepContainer />;
}
