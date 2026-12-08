"use client";

import { usePathname } from "next/navigation";
import { useCallback, type ReactNode } from "react";
import { MenuFilterContext, WriteAccessContext, WriteGate, type MenuItem } from "@/components/ui";
import { areaForPath, can, type AdminRole, type Permission } from "@/config/permissions";
import { selectAdminRole } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";

/**
 * Narrows every RowMenu and hides FormActionBar/Writable when the signed-in admin role
 * cannot write in the area of the current page. Mounted once by the admin layout.
 */
export function AdminRoleProvider({ children }: { children: ReactNode }) {
  const role = useAdminRole();
  const pathname = usePathname();
  const area = areaForPath(pathname);
  const writable = !area || can(role, `${area}.write`);
  // Read-only access keeps view and download entries and drops every action that changes data.
  const filter = useCallback(
    (items: MenuItem[]) => (writable ? items : items.filter((i) => /^(View|Download|Learner progress)/.test(i.label))),
    [writable],
  );
  return (
    <WriteAccessContext.Provider value={writable}>
      <MenuFilterContext.Provider value={filter}>{children}</MenuFilterContext.Provider>
    </WriteAccessContext.Provider>
  );
}

export function useAdminRole(): AdminRole {
  return useAppSelector(selectAdminRole);
}

/** `const can = useCan(); can("bookings.write")` */
export function useCan() {
  const role = useAdminRole();
  return (permission: Permission) => can(role, permission);
}

/** Renders children only when the signed-in admin role holds the permission. */
export function Can({ permission, children, fallback = null }: { permission: Permission; children: ReactNode; fallback?: ReactNode }) {
  return <>{useCan()(permission) ? children : fallback}</>;
}

/** Renders children only when the role may write in the area of the current page. */
export const Writable = WriteGate;
