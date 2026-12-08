"use client";

import { Layout, Menu, Modal, type MenuProps } from "antd";
import { Award, LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PortalNav } from "@/config/nav";
import { can } from "@/config/permissions";
import { useLogout } from "@/hooks/useLogout";
import { selectAdminRole } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";

const { Sider } = Layout;

type Props = {
  nav: PortalNav;
  collapsed: boolean;
  isMobile?: boolean;
  onNavigate?: () => void;
};

export default function SidebarContainer({ nav, collapsed, isMobile = false, onNavigate }: Props) {
  const pathname = usePathname();
  const adminRole = useAppSelector(selectAdminRole);
  const [logout] = useLogout();
  const [modal, contextHolder] = Modal.useModal();

  // Areas the admin role cannot open are hidden.
  const groups = nav.groups
    .map((g) => ({ ...g, items: g.items.filter((i) => !i.area || can(adminRole, `${i.area}.view`)) }))
    .filter((g) => g.items.length > 0);

  // Active item: longest href that prefixes the path.
  let selected = "";
  for (const g of groups)
    for (const i of g.items)
      if ((pathname === i.href || pathname.startsWith(`${i.href}/`)) && i.href.length > selected.length) selected = i.href;

  const toItem = (i: PortalNav["groups"][number]["items"][number]) => ({
    key: i.href,
    icon: <i.icon size={18} strokeWidth={1.8} />,
    label: <Link href={i.href}>{i.label}</Link>,
  });

  const items: MenuProps["items"] = [
    ...groups.map((g, idx) =>
      g.label
        ? { type: "group" as const, key: `g-${idx}`, label: collapsed ? null : g.label.toUpperCase(), children: g.items.map(toItem) }
        : { type: "group" as const, key: `g-${idx}`, children: g.items.map(toItem) },
    ),
    { type: "divider" },
    { key: "logout", icon: <LogOut size={18} strokeWidth={1.8} />, label: "Log out", danger: true },
  ];

  const onClick: MenuProps["onClick"] = ({ key }) => {
    if (key === "logout") {
      modal.confirm({
        title: "Log out?",
        content: "You will need to sign in again to use the dashboard.",
        okText: "Log out",
        okButtonProps: { danger: true },
        onOk: logout,
      });
      return;
    }
    onNavigate?.();
  };

  return (
    <Sider
      width={264}
      theme="light"
      trigger={null}
      collapsible
      collapsed={collapsed}
      collapsedWidth={isMobile ? 0 : 76}
      className="scroll-hide border-r border-hairline"
      style={{
        height: "100vh",
        overflow: "auto",
        ...(isMobile ? { position: "fixed", left: 0, top: 0, zIndex: 1000 } : {}),
      }}
    >
      {contextHolder}
      <Link href={nav.brand.homeHref} className="flex h-[72px] items-center gap-3 px-5" aria-label="Go to dashboard">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand text-white">
          <Award size={20} />
        </span>
        {!collapsed && (
          <span className="leading-tight">
            <span className="block text-[15px] font-bold text-ink">{nav.brand.name}</span>
            <span className="block text-xs text-ink-tertiary">{nav.brand.tagline}</span>
          </span>
        )}
      </Link>
      <Menu
        mode="inline"
        selectedKeys={[selected]}
        items={items}
        onClick={onClick}
        className="!border-none px-3 pb-6"
      />
    </Sider>
  );
}
