import { Mail } from "lucide-react";
import { AuthBadge, AuthCta, AuthHead, AuthTextLink } from "./auth-parts";

/** "Check your email" confirmation. Worded the same whether or not the address has an account. */
export function SentView({ email }: { email: string }) {
  const encoded = encodeURIComponent(email);
  return (
    <>
      <AuthBadge className="bg-info-subtle">
        <Mail size={25} className="text-info-ink" />
      </AuthBadge>
      <AuthHead
        title="Check your email"
        subtitle={"If " + email + " belongs to an account, a reset link is on its way. It works once and expires in 30 minutes."}
      />
      <div className="flex items-start gap-2.5 rounded-xl border border-hairline bg-surface-alt px-3.5 py-3 text-[14px] leading-5 text-ink-tertiary">
        <Mail size={16} className="mt-0.5 shrink-0" />
        <p>Nothing arrived? Check your spam folder before asking for another link.</p>
      </div>
      <AuthCta href="/login">Back to sign in</AuthCta>
      <AuthTextLink href={"/forgot-password?email=" + encoded}>Send the link again</AuthTextLink>
    </>
  );
}
