"use client";

import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, type ReactNode } from "react";
import { roleHome, SET_PASSWORD_PATH } from "@/config/roles";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { ProviderShell } from "./_components/ProviderShell";

/** Renders the portal only for a signed-in provider; everyone else is sent where they belong. */
function ProviderGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppSelector(selectUser);
  const allowed = user?.role === "provider" && !user.mustChangePassword;

  useEffect(() => {
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.mustChangePassword) router.replace(SET_PASSWORD_PATH);
    else if (user.role !== "provider") router.replace(roleHome[user.role]);
  }, [user, router, pathname]);

  if (!allowed) return null;
  return <ProviderShell>{children}</ProviderShell>;
}

export default function ProviderLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={null}>
      <ProviderGuard>{children}</ProviderGuard>
    </Suspense>
  );
}
