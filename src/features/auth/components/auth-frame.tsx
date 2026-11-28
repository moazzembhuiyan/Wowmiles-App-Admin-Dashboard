"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import type { AuthPortal } from "@/features/auth/portal";
import { AuthBrandPanel, AuthMobileBrand } from "./auth-brand";

type AuthFrameProps = {
  /** Portal used unless the path matches an override. */
  portal: AuthPortal;
  /** Routes that show another portal's branding, matched by path prefix. */
  overrides?: { pathPrefix: string; portal: AuthPortal }[];
  children: ReactNode;
};

/** Split-screen frame shared by every auth screen: brand panel plus a centred form column. */
export function AuthFrame({ portal, overrides = [], children }: AuthFrameProps) {
  const pathname = usePathname();
  const active =
    overrides.find((o) => pathname === o.pathPrefix || pathname.startsWith(`${o.pathPrefix}/`))?.portal ?? portal;

  return (
    <div className="flex min-h-screen flex-col bg-canvas lg:flex-row">
      <AuthMobileBrand portal={active} />
      <AuthBrandPanel portal={active} />
      <main className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
        <div className="flex w-full max-w-[520px] flex-col gap-6">{children}</div>
      </main>
    </div>
  );
}
