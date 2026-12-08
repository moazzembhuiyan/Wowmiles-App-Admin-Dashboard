"use client";

import { usePathname, useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { canViewPath } from "@/config/permissions";
import { useAdminRole } from "@/hooks/can";

/** A page the admin role may not open (or a write screen without write access) goes back to the dashboard, as before. */
export function RouteForbidden({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const role = useAdminRole();
  const allowed = canViewPath(role, pathname);

  useEffect(() => {
    if (!allowed) router.replace("/admin/dashboard");
  }, [allowed, router]);

  return allowed ? children : null;
}
