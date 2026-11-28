import { Mail } from "lucide-react";
import { AuthBadge, AuthCta, AuthHead, AuthTextLink } from "./auth-parts";

/**
 * "Check your email" confirmation. There is no mailbox in this prototype, so a
 * demo link stands in for the one in the email and opens the reset form.
 */
export function SentView({ email }: { email: string }) {
  const encoded = encodeURIComponent(email);
  return (
    <>
      <AuthBadge className="bg-info-subtle">
        <Mail size={25} className="text-info-ink" />
      </AuthBadge>
      <AuthHead
        title="Check your email"
        subtitle={"We sent a reset link to " + email + ". It works once and expires in 30 minutes."}
      />
      <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-surface-alt px-3.5 py-3 text-[14px] leading-5 text-ink-tertiary">
        <Mail size={16} className="mt-0.5 shrink-0" />
        <p>Nothing arrived? Check your spam folder before asking for another link.</p>
      </div>
      <AuthCta href="/login">Back to sign in</AuthCta>
      <AuthTextLink href={"/forgot-password?email=" + encoded}>Send the link again</AuthTextLink>
      <AuthTextLink href={"/reset-password?email=" + encoded}>Open reset link (demo)</AuthTextLink>
    </>
  );
}
