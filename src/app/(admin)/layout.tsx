import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { AdminShell } from "@/features/admin/admin-shell";
import { AdminRoleProvider } from "@/features/auth/can";
import { getAdminRole } from "@/features/auth/server-session";

async function RoleScope({ children }: { children: React.ReactNode }) {
  const role = await getAdminRole();
  return (
    <AdminRoleProvider role={role}>
      <AdminShell>{children}</AdminShell>
    </AdminRoleProvider>
  );
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <RoleScope>{children}</RoleScope>
    </Suspense>
  );
}
