import { CircleCheck } from "lucide-react";
import { AuthBadge, AuthCta, AuthHead } from "../../_components/auth-parts";
import { adminPortal } from "../../_components/portals";

export const metadata = { title: `Password updated | ${adminPortal.name}` };

export default function SuccessPage() {
  return (
    <>
      <AuthBadge className="bg-success-subtle">
        <CircleCheck size={25} className="text-success" />
      </AuthBadge>
      <AuthHead
        title="Password updated"
        subtitle="You can sign in with your new password now. Any other devices have been signed out."
      />
      <AuthCta href="/login">Go to sign in</AuthCta>
    </>
  );
}
