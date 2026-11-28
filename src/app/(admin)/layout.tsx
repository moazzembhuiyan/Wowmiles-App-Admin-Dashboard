import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { AdminShell } from "@/features/admin/admin-shell";
import { AdminRoleProvider } from "@/features/auth/can";
import { getSession } from "@/features/auth/session";
import { DEFAULT_ADMIN_ROLE } from "@/features/auth/permissions";

async function RoleScope({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const role = session?.adminRole ?? DEFAULT_ADMIN_ROLE;
  const name = session?.name ?? "";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <AdminRoleProvider role={role}>
      <AdminShell person={name ? { name, initials } : undefined}>{children}</AdminShell>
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
