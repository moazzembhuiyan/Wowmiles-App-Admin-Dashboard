"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Callout, Card, PageBody, Pill, type PillTone } from "@/components/ui";
import { areas, roleNames, type Access, type RolePermissions, type RoleName, type TeamMember } from "@/features/admin/team/data/team";
import { TeamTabs } from "./team-tabs";

const accessTone: Record<Access, PillTone> = {
  "Full access": "success",
  "View only": "info",
  "No access": "neutral",
};

const filterOptions = ["All access", "Full access", "View only", "No access"];

export function RolesView({ team, permissions }: { team: TeamMember[]; permissions: RolePermissions }) {
  const [role, setRole] = useState<RoleName>("Operations");
  const [filter, setFilter] = useState("All access");
  const perms = permissions[role];
  const count = (r: RoleName) => team.filter((m) => m.role === r).length;

  const items = areas
    .map((a, i) => ({ ...a, access: perms.access[i] }))
    .filter((a) => filter === "All access" || a.access === filter);

  return (
    <>
      <PageMeta title="Team & roles" subtitle="What each role is allowed to do" />
      <PageBody className="!pt-8">
        <TeamTabs
          peopleCount={team.length}
          filter={{ heading: "Access level", options: filterOptions, value: filter, onChange: setFilter }}
        />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <div className="px-5 pb-3 pt-5">
              <h2 className="text-[20px] font-semibold leading-7 text-ink">{role}</h2>
              <p className="text-[14px] leading-5 text-ink-tertiary">{perms.blurb}</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 sm:gap-x-6 sm:px-5">
              {items.map((a) => {
                return (
                  <div key={a.name} className="flex items-center justify-between gap-3 border-t border-hairline px-5 py-3.5 sm:px-0">
                    <div className="min-w-0">
                      <p className="text-[16px] font-medium leading-6 text-ink">{a.name}</p>
                      <p className="text-[14px] leading-5 text-ink-tertiary">{a.hint}</p>
                    </div>
                    <Pill tone={accessTone[a.access]}>{a.access}</Pill>
                  </div>
                );
              })}
            </div>
            {items.length === 0 && (
              <p className="border-t border-hairline px-5 py-10 text-center text-[14px] text-ink-tertiary">
                No areas with this access level
              </p>
            )}
          </Card>
          <div className="flex flex-col gap-4">
            <Card>
              <h2 className="px-5 pb-2 pt-5 text-[20px] font-semibold leading-7 text-ink">Roles</h2>
              <div role="listbox" aria-label="Roles" className="pb-2">
                {roleNames.map((r) => (
                  <button
                    key={r}
                    type="button"
                    role="option"
                    aria-selected={r === role}
                    onClick={() => setRole(r)}
                    className={`flex w-full items-center justify-between px-5 py-3 text-[14px] ${
                      r === role ? "bg-surface-alt font-medium text-ink" : "text-ink-tertiary hover:bg-surface-alt"
                    }`}
                  >
                    {r}
                    <span>{count(r)}</span>
                  </button>
                ))}
              </div>
            </Card>
            <Callout title="Finance is restricted">
              Only Administrators can change commission rates, reward pricing or mark invoices paid. Every one of those writes an audit entry.
            </Callout>
          </div>
        </div>
      </PageBody>
    </>
  );
}
