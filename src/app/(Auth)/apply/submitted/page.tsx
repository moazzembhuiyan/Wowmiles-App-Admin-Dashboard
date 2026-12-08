import { vendorPortal } from "../_components/portal";
import { SubmittedView } from "../_components/submitted-view";

export const metadata = { title: `Application received | ${vendorPortal.name}` };

export default function ApplySubmittedPage() {
  return <SubmittedView />;
}
