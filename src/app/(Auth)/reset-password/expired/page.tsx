import { TriangleAlert } from "lucide-react";
import { AuthBadge, AuthCta, AuthHead, AuthTextLink } from "../../_components/auth-parts";
import { adminPortal } from "../../_components/portals";

export const metadata = { title: `Link expired | ${adminPortal.name}` };

export default function ExpiredPage() {
  return (
    <>
      <AuthBadge className="bg-warning-subtle">
        <TriangleAlert size={25} className="text-warning" />
      </AuthBadge>
      <AuthHead
        title="Link invalid or expired"
        subtitle="Reset links work once and last 30 minutes. Ask for a new one and we will email it straight away."
      />
      <AuthCta href="/forgot-password">Send a new link</AuthCta>
      <AuthTextLink href="/login">Back to sign in</AuthTextLink>
    </>
  );
}
