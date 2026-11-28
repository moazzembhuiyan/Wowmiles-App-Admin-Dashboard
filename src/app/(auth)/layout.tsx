import { Suspense, type ReactNode } from "react";
import { AuthFrame } from "@/features/auth/components/auth-frame";
import { vendorPortal } from "@/features/vendor/apply/data/portal";
import { adminPortal } from "./portal";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <AuthFrame portal={adminPortal} overrides={[{ pathPrefix: "/apply", portal: vendorPortal }]}>
      <Suspense fallback={null}>{children}</Suspense>
    </AuthFrame>
  );
}
