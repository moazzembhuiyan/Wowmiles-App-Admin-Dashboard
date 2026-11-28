"use client";

import { Plus, RotateCcw, Send, Settings, UserRound, UserX } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import {
  Button,
  ConfirmModal,
  DataTable,
  DetailsModal,
  LinkButton,
  PageBody,
  Pill,
  PillTabs,
  PrimaryCell,
  RowActions,
  useToast,
  type Column,
  type MenuItem,
  type PillTone,
} from "@/components/ui";
import { SEAT_LIMIT, initialMembers, seatsUsed, tabOf, type Member, type MemberStatus, type Role, type TeamTab } from "../data/team";
import { ChangeRoleDialog } from "./change-role-dialog";
import { InviteDialog } from "./invite-dialog";

const TABS: TeamTab[] = ["All", "Active", "Invited", "Removed"];
const statusTone: Record<MemberStatus, PillTone> = { Active: "success", "Invite sent": "warning", Removed: "neutral" };

type Dialog =
  | { kind: "invite" }
  | { kind: "details" | "role" | "remove" | "restore"; member: Member }
  | null;

const columns: Column<Member>[] = [
  { header: "Member", cell: (m) => <PrimaryCell title={m.name} sub={m.you ? `${m.email} · you` : m.email} />, className: "min-w-[240px]" },
  { header: "Role", cell: (m) => m.role, className: "text-ink-tertiary" },
  { header: "Last active", cell: (m) => m.lastActive, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Added", cell: (m) => m.added, className: "whitespace-nowrap text-ink-tertiary" },
  { header: "Status", cell: (m) => <Pill tone={statusTone[m.status]}>{m.status}</Pill> },
];

export function TeamView() {
  const { search } = useGlobalSearch();
  const { toast, show } = useToast();
  const [members, setMembers] = useState<Member[]>(initialMembers);
  const [tab, setTab] = useState<TeamTab>("All");
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState<Dialog>(null);

  const used = seatsUsed(members);
  const close = () => setDialog(null);
  const patch = (id: string, changes: Partial<Member>) =>
    setMembers((list) => list.map((m) => (m.id === id ? { ...m, ...changes } : m)));

  const tabs = TABS.map((t) => ({
    key: t,
    label: t,
    count: t === "All" ? members.length : members.filter((m) => tabOf[m.status] === t).length,
  }));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter(
      (m) =>
        (tab === "All" || tabOf[m.status] === tab) &&
        (!q || [m.name, m.email, m.role].some((v) => v.toLowerCase().includes(q))),
    );
  }, [members, tab, search]);

  function menuFor(m: Member): MenuItem[] {
    const open = (kind: "details" | "role" | "remove" | "restore") => () => setDialog({ kind, member: m });
    const items: MenuItem[] = [{ label: "View details", icon: UserRound, onClick: open("details") }];
    if (m.status === "Invite sent") {
      items.push({ label: "Resend invite", icon: Send, onClick: () => show(`Invite sent again to ${m.email}.`) });
    }
    if (m.status === "Removed") items.push({ label: "Restore access", icon: RotateCcw, onClick: open("restore") });
    if (!m.you && m.status !== "Removed") {
      items.push({ label: "Change role", icon: Settings, onClick: open("role") });
      items.push({ label: "Remove from team", icon: UserX, danger: true, onClick: open("remove") });
    }
    return items;
  }

  function invite({ name, email, role }: { name: string; email: string; role: Role }) {
    setMembers((list) => [
      ...list,
      { id: `m${Date.now()}`, name, email, role, lastActive: "Never", added: "Today", status: "Invite sent" },
    ]);
  }

  return (
    <>
      <PageMeta
        title="Team"
        subtitle={`Who at Emirates can use this portal · ${used} of ${SEAT_LIMIT} seats used`}
        actions={
          <>
            <LinkButton href="/vendor/team/account" variant="secondary">
              <UserRound size={16} /> <span className="hidden sm:inline">My account</span>
            </LinkButton>
            <Button variant="primary" onClick={() => setDialog({ kind: "invite" })}>
              <Plus size={16} /> <span className="hidden sm:inline">Invite teammate</span>
            </Button>
          </>
        }
      />
      <PageBody className="gap-5">
        <PillTabs
          tabs={tabs}
          value={tab}
          label="Member status"
          onChange={(key) => {
            setTab(key as TeamTab);
            setPage(1);
          }}
        />
        <DataTable
          columns={columns}
          rows={filtered}
          rowKey={(m) => m.id}
          empty="No matching members"
          noun="members"
          paging={{ page, onChange: setPage }}
          actions={(m) => (
            <RowActions
              onView={() => setDialog({ kind: "details", member: m })}
              viewLabel={`View ${m.name}`}
              menuLabel={`Actions for ${m.name}`}
              items={menuFor(m)}
            />
          )}
        />
      </PageBody>

      {dialog?.kind === "invite" && (
        <InviteDialog
          seatsUsed={used}
          seatLimit={SEAT_LIMIT}
          existingEmails={members.map((m) => m.email.toLowerCase())}
          onClose={close}
          onInvite={invite}
        />
      )}
      {dialog?.kind === "details" && (
        <DetailsModal
          title={dialog.member.name}
          onClose={close}
          rows={[
            { label: "Email", value: dialog.member.email },
            { label: "Role", value: dialog.member.role },
            { label: "Last active", value: dialog.member.lastActive },
            { label: "Added", value: dialog.member.added },
            { label: "Status", value: dialog.member.status },
          ]}
        />
      )}
      {dialog?.kind === "role" && (
        <ChangeRoleDialog
          member={dialog.member}
          onClose={close}
          onSave={(role) => {
            patch(dialog.member.id, { role });
            show(`${dialog.member.name} is now ${role}.`);
            close();
          }}
        />
      )}
      {dialog?.kind === "remove" && (
        <ConfirmModal
          danger
          title="Remove from team?"
          body={`${dialog.member.name} loses access to the portal straight away and the seat is freed. You can restore them later.`}
          confirmLabel="Remove"
          onCancel={close}
          onConfirm={() => {
            patch(dialog.member.id, { status: "Removed" });
            show(`${dialog.member.name} removed.`);
            close();
          }}
        />
      )}
      {dialog?.kind === "restore" && (
        <ConfirmModal
          title={used >= SEAT_LIMIT ? "No seats left" : "Restore access?"}
          body={
            used >= SEAT_LIMIT
              ? "All seats are in use. Remove another member to free one first."
              : `${dialog.member.name} gets back in with the ${dialog.member.role} role and takes a seat.`
          }
          confirmLabel={used >= SEAT_LIMIT ? "OK" : "Restore"}
          onCancel={close}
          onConfirm={() => {
            if (used < SEAT_LIMIT) {
              patch(dialog.member.id, { status: "Active" });
              show(`${dialog.member.name} restored.`);
            }
            close();
          }}
        />
      )}
      {toast}
    </>
  );
}
