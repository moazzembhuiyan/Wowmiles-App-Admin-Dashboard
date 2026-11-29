import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { AdminShell } from "@/features/admin/admin-shell";
import { AdminRoleProvider } from "@/features/auth/can";
import { getSession } from "@/features/auth/session";
import { DEFAULT_ADMIN_ROLE } from "@/features/auth/permissions";
import { api } from "@/lib/api";

type Counts = {
  reservations: { overdue: number; awaiting: number };
  agencies: { pending: number };
  suppliers: { pendingApplications: number };
};

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Bell text from the live sidebar counts; undefined when they cannot be read. */
async function notificationsSummary(): Promise<string | undefined> {
  try {
    const { data: c } = await api<Counts>("/admin/counts");
    const parts: string[] = [];
    if (c.agencies.pending) parts.push(`${plural(c.agencies.pending, "agency is", "agencies are")} waiting for verification`);
    if (c.suppliers.pendingApplications) parts.push(`${plural(c.suppliers.pendingApplications, "supplier application is", "supplier applications are")} waiting for review`);
    const bookings = c.reservations.overdue + c.reservations.awaiting;
    if (bookings) parts.push(`${plural(bookings, "booking needs", "bookings need")} a supplier response`);
    return parts.length ? `${parts.join(", ")}.` : "Nothing is waiting for you right now.";
  } catch {
    return undefined;
  }
}

async function RoleScope({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  const role = session?.adminRole ?? DEFAULT_ADMIN_ROLE;
  const name = session?.name ?? "";
  const summary = await notificationsSummary();
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return (
    <AdminRoleProvider role={role}>
      <AdminShell person={name ? { name, initials } : undefined} summary={summary}>{children}</AdminShell>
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
