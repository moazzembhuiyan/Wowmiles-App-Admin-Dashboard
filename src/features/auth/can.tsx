"use client";

import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, type ReactNode } from "react";
import { MenuFilterContext, WriteAccessContext, WriteGate, type MenuItem } from "@/components/ui";
import { DEFAULT_ADMIN_ROLE, areaForPath, can, type AdminRole, type Permission } from "./permissions";

const AdminRoleContext = createContext<AdminRole>(DEFAULT_ADMIN_ROLE);

/** Hands the role read from the session on the server to client components. */
export function AdminRoleProvider({ role, children }: { role: AdminRole; children: ReactNode }) {
  const pathname = usePathname();
  const area = areaForPath(pathname);
  const writable = !area || can(role, `${area}.write`);
  // Read-only access keeps view and download entries and drops every action that changes data.
  const filter = useCallback(
    (items: MenuItem[]) => (writable ? items : items.filter((i) => /^(View|Download|Learner progress)/.test(i.label))),
    [writable],
  );
  return (
    <AdminRoleContext.Provider value={role}>
      <WriteAccessContext.Provider value={writable}>
        <MenuFilterContext.Provider value={filter}>{children}</MenuFilterContext.Provider>
      </WriteAccessContext.Provider>
    </AdminRoleContext.Provider>
  );
}

export function useAdminRole(): AdminRole {
  return useContext(AdminRoleContext);
}

/** `const can = useCan(); can("bookings.write")` */
export function useCan() {
  const role = useAdminRole();
  return (permission: Permission) => can(role, permission);
}

/** Renders children only when the signed-in admin role holds the permission. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  const role = useAdminRole();
  return <>{can(role, permission) ? children : fallback}</>;
}

/** Renders children only when the role may write in the area of the current page. */
export const Writable = WriteGate;
