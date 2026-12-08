"use client";

import type { ReactNode } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteForbidden } from "./_components/RouteForbidden";
import { AdminShell } from "./_components/AdminShell";
import { AdminRoleProvider } from "@/hooks/can";
import { usePortalGuard } from "@/hooks/usePortalGuard";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const user = usePortalGuard("admin");
  if (!user) return <PageSkeleton />;
  return (
    <AdminRoleProvider>
      <AdminShell>
        <RouteForbidden>{children}</RouteForbidden>
      </AdminShell>
    </AdminRoleProvider>
  );
}
