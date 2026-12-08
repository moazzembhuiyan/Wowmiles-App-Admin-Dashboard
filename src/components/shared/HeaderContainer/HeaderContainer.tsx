"use client";

import { Avatar, Button, Dropdown, Layout } from "antd";
import { AlignJustify, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { titleForPath, type PortalNav } from "@/config/nav";
import { ADMIN_ROLE_LABEL } from "@/config/permissions";
import { useLogout } from "@/hooks/useLogout";
import { selectUser } from "@/redux/features/authSlice";
import { useAppSelector } from "@/redux/hooks";
import { initials } from "@/utils/format";

const { Header } = Layout;

type Props = {
  nav: PortalNav;
  profileHref: string;
  collapsed: boolean;
  setCollapsed: (value: boolean) => void;
  isMobile?: boolean;
};

export default function HeaderContainer({ nav, profileHref, collapsed, setCollapsed, isMobile = false }: Props) {
  const pathname = usePathname();
  const user = useAppSelector(selectUser);
  const [logout] = useLogout();

  const roleLabel = user?.adminRole ? ADMIN_ROLE_LABEL[user.adminRole] : user?.role === "vendor" ? "Supplier" : "Provider";

  return (
    <Header
      className="!flex !h-[72px] shrink-0 items-center justify-between border-b border-hairline"
      style={{ paddingInline: isMobile ? 12 : 32 }}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Button
          type="text"
          aria-label={collapsed ? "Open sidebar" : "Close sidebar"}
          icon={<AlignJustify size={20} />}
          onClick={() => setCollapsed(!collapsed)}
        />
        <h1 className="truncate text-lg font-semibold text-ink sm:text-xl">{titleForPath(nav, pathname)}</h1>
      </div>

      <Dropdown
        trigger={["click"]}
        menu={{
          items: [
            { key: "profile", icon: <UserRound size={16} />, label: <Link href={profileHref}>My profile</Link> },
            { type: "divider" },
            { key: "logout", icon: <LogOut size={16} />, label: "Log out", danger: true, onClick: logout },
          ],
        }}
      >
        <button type="button" className="flex cursor-pointer items-center gap-3 rounded-xl px-2 py-1 hover:bg-canvas">
          <Avatar style={{ backgroundColor: "#eef0fc", color: "#3f4ab8", fontWeight: 600 }}>{initials(user?.name)}</Avatar>
          <span className="hidden text-left leading-tight sm:block">
            <span className="block text-sm font-semibold text-ink">{user?.name ?? ""}</span>
            <span className="block text-xs text-ink-tertiary">{roleLabel}</span>
          </span>
        </button>
      </Dropdown>
    </Header>
  );
}
