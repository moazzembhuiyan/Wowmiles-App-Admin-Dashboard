"use client";

import { Grid, Layout, Result } from "antd";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import HeaderContainer from "@/components/shared/HeaderContainer/HeaderContainer";
import SidebarContainer from "@/components/shared/SidebarContainer/SidebarContainer";
import type { PortalNav } from "@/config/nav";
import { canViewPath } from "@/config/permissions";
import { roleHome, SET_PASSWORD_PATH, type Role } from "@/config/roles";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";

const { Content } = Layout;

type Props = { role: Role; nav: PortalNav; profileHref: string; children: ReactNode };

/** Shell for every portal: role guard, sidebar, header and content. */
export default function PortalLayout({ role, nav, profileHref, children }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const user = useAppSelector(selectUser);
  const screens = Grid.useBreakpoint();
  const isMobile = !screens.lg;
  // Collapsed by default on small screens; a toggle holds until the breakpoint changes.
  const [toggle, setToggle] = useState<{ mobile: boolean; collapsed: boolean } | null>(null);
  const collapsed = toggle && toggle.mobile === isMobile ? toggle.collapsed : isMobile;
  const setCollapsed = (value: boolean) => setToggle({ mobile: isMobile, collapsed: value });

  const allowed = user?.role === role && !user.mustChangePassword;

  useEffect(() => {
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (user.mustChangePassword) router.replace(SET_PASSWORD_PATH);
    else if (user.role !== role) router.replace(roleHome[user.role]);
  }, [user, role, router, pathname]);

  if (!allowed) return null;

  const forbidden = role === "admin" && user.adminRole && !canViewPath(user.adminRole, pathname);

  return (
    <Layout style={{ height: "100vh", overflow: "hidden" }}>
      <SidebarContainer nav={nav} collapsed={collapsed} isMobile={isMobile} onNavigate={() => isMobile && setCollapsed(true)} />
      {isMobile && !collapsed && (
        <div className="fixed inset-0 z-[999] bg-black/40" onClick={() => setCollapsed(true)} aria-hidden="true" />
      )}
      <Layout style={{ minWidth: 0 }}>
        <HeaderContainer nav={nav} profileHref={profileHref} collapsed={collapsed} setCollapsed={setCollapsed} isMobile={isMobile} />
        <Content className="overflow-auto" style={{ padding: isMobile ? 16 : 32 }}>
          {forbidden ? (
            <Result
              status="403"
              title="No access"
              subTitle="Your admin role cannot open this page."
              extra={<Link href={roleHome.admin}>Back to dashboard</Link>}
            />
          ) : (
            children
          )}
        </Content>
      </Layout>
    </Layout>
  );
}
