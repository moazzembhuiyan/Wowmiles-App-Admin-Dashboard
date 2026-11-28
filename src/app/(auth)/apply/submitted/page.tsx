import { SubmittedView } from "@/features/vendor/apply/components/submitted-view";
import { vendorPortal } from "@/features/vendor/apply/data/portal";

export const metadata = { title: `Application received | ${vendorPortal.name}` };

export default function ApplySubmittedPage() {
  return <SubmittedView />;
}
