"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { roleHome, SET_PASSWORD_PATH } from "@/config/roles";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { VendorShell } from "./_components/VendorShell";

/** Client-side role guard: only a signed-in supplier on its own password sees the vendor portal. */
function Guard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppSelector(selectUser);

  useEffect(() => {
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.mustChangePassword) router.replace(SET_PASSWORD_PATH);
    else if (user.role !== "vendor") router.replace(roleHome[user.role]);
  }, [user, router, pathname]);

  if (user?.role !== "vendor" || user.mustChangePassword) return null;
  return <VendorShell>{children}</VendorShell>;
}

export default function VendorLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Guard>{children}</Guard>
    </Suspense>
  );
}
