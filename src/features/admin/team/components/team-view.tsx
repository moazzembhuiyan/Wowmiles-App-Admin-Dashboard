"use client";

import { Writable } from "@/features/auth/can";
import { useMemo, useState } from "react";
import { Clock, Eye, Plus, Settings, XCircle } from "lucide-react";
import { PAGE_LIMIT } from "@/lib/paging";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Button, DataTable, PageBody, Pill, PrimaryCell, RowActions, useToast, type Column, type MenuItem, type PillTone } from "@/components/ui";
import { changeMemberRole, inviteMember, reinstateMember, removeMember, revokeInvite, suspendMember, type ActionResult } from "@/features/admin/team/actions";
import { type RoleName, type TeamMember, type TeamStatus } from "@/features/admin/team/data/team";
import { InviteDialog } from "./invite-dialog";
import { MemberDialog } from "./member-dialogs";
import type { MemberAction, TeamDialog } from "./team-dialogs";
import { TeamTabs } from "./team-tabs";

const AUDIT_HREF = "/audit-log";
const statusTone: Record<TeamStatus, PillTone> = { Active: "success", Suspended: "error", Invited: "warning" };
const statusOptions = ["All statuses", "Active", "Suspended", "Invited"];

const muted = (text: string | number | null) => <span className="text-ink-tertiary">{text}</span>;

const columns: Column<TeamMember>[] = [
  { header: "Person", cell: (m) => <PrimaryCell title={m.name} sub={m.email} /> },
  { header: "Role", cell: (m) => muted(m.role) },
  { header: "Last active", cell: (m) => muted(m.lastActive) },
  { header: "Approvals · 30d", cell: (m) => muted(m.approvals ?? "—") },
  { header: "Status", cell: (m) => <Pill tone={statusTone[m.status]}>{m.status}</Pill> },
];

function menuItems(member: TeamMember, open: (action: MemberAction) => void): MenuItem[] {
  return [
    { label: "View activity", icon: Eye, href: AUDIT_HREF },
    { label: "Change role", icon: Settings, onClick: () => open("role") },
    {
      label: member.status === "Suspended" ? "Reinstate access" : "Suspend access",
      icon: Clock,
      onClick: () => open(member.status === "Suspended" ? "reinstate" : "suspend"),
    },
    ...(member.status === "Invited"
      ? [{ label: "Revoke invite", icon: XCircle, danger: true, onClick: () => open("remove") }]
      : [{ label: "Remove from team", icon: XCircle, danger: true, onClick: () => open("delete") }]),
  ];
}

export function TeamView({ members: team }: { members: TeamMember[] }) {
  const { toast, show } = useToast();
  const [dialog, setDialog] = useState<TeamDialog>(null);
  const [statusFilter, setStatusFilter] = useState("All statuses");
  const [page, setPage] = useState(1);
  const { search } = useGlobalSearch();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return team.filter(
      (m) =>
        (statusFilter === "All statuses" || m.status === statusFilter) &&
        (!q || [m.name, m.email, m.role].some((v) => v.toLowerCase().includes(q))),
    );
  }, [team, search, statusFilter]);

  const closeDialog = () => setDialog(null);

  async function applyMemberAction(action: MemberAction, member: TeamMember, role: RoleName, reason: string) {
    const result: ActionResult =
      action === "remove"
        ? await revokeInvite(member.id)
        : action === "delete"
          ? await removeMember(member.id)
          : action === "suspend"
          ? await suspendMember(member.id, reason)
          : action === "reinstate"
            ? await reinstateMember(member.id)
            : await changeMemberRole(member.id, role);
    if (!result.ok) show(result.error);
    closeDialog();
  }

  return (
    <>
      <PageMeta
        title="Team & roles"
        subtitle="Who can sign in to the console, and what they can do"
        actions={
          <Writable>
            <Button variant="primary" onClick={() => setDialog({ kind: "invite" })}>
              <Plus size={16} /> <span className="hidden sm:inline">Invite admin</span>
            </Button>
          </Writable>
        }
      />
      <PageBody className="!pt-8">
        <TeamTabs
          peopleCount={team.length}
          filter={{
            heading: "Status",
            options: statusOptions,
            value: statusFilter,
            onChange: (v) => {
              setStatusFilter(v);
              setPage(1);
            },
          }}
        />
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(m) => m.id}
          empty="No matching administrators"
          noun="administrators"
          paging={{ page, onChange: setPage, pageSize: PAGE_LIMIT }}
          actions={(m) => (
            <RowActions
              viewHref={AUDIT_HREF}
              viewLabel={`View activity for ${m.name}`}
              menuLabel={`Actions for ${m.name}`}
              items={menuItems(m, (kind) => setDialog({ kind, member: m }))}
            />
          )}
        />
      </PageBody>

      {dialog?.kind === "invite" && (
        <InviteDialog
          onClose={closeDialog}
          onInvite={inviteMember}
        />
      )}
      {dialog && dialog.kind !== "invite" && (
        <MemberDialog
          action={dialog.kind}
          member={dialog.member}
          onClose={closeDialog}
          onConfirm={(role, reason) => applyMemberAction(dialog.kind as MemberAction, dialog.member, role, reason)}
        />
      )}
      {toast}
    </>
  );
}
