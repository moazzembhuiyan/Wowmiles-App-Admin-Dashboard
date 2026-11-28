import { Mail } from "lucide-react";
import { AuthBadge, AuthCta, AuthHead } from "@/features/auth/components/auth-parts";

/** Confirmation shown once the partner application has been submitted. */
export function SubmittedView() {
  return (
    <>
      <AuthBadge className="bg-info-subtle">
        <Mail size={25} className="text-info-ink" />
      </AuthBadge>
      <AuthHead
        title="Application received"
        subtitle="Beverly checks the documents by hand. Most applications are answered within two working days."
      />
      <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-surface-alt px-3.5 py-3 text-[14px] leading-5 text-ink-tertiary">
        <Mail size={16} className="mt-0.5 shrink-0" />
        <p>You cannot list services or see reservations until the application is approved.</p>
      </div>
      <AuthCta href="/login">Back to sign in</AuthCta>
    </>
  );
}
