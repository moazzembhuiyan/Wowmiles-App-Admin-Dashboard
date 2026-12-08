"use client";

import type { ReactNode } from "react";
import PortalLayout from "@/components/shared/PortalLayout/PortalLayout";
import { adminNav } from "@/config/nav";

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <PortalLayout role="admin" nav={adminNav} profileHref="/admin/profile">
      {children}
    </PortalLayout>
  );
}
