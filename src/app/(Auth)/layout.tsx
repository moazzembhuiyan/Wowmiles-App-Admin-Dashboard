import { Suspense, type ReactNode } from "react";
import { AuthFrame } from "./_components/auth-frame";
import { adminPortal, vendorPortal } from "./_components/portals";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <AuthFrame portal={adminPortal} overrides={[{ pathPrefix: "/apply", portal: vendorPortal }]}>
        {children}
      </AuthFrame>
    </Suspense>
  );
}
