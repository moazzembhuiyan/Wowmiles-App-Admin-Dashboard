import { Button, LinkButton, Overlay } from "@/components/ui";
import { Writable } from "@/features/auth/can";
import type { Announcement } from "@/features/admin/notifications/types";

export function AnnouncementDetails({ announcement: a, onClose }: { announcement: Announcement; onClose: () => void }) {
  const editable = a.status === "draft" || a.status === "scheduled";
  const facts = [
    ["Audience", a.audience],
    ["Channel", a.channel],
    ["Sent", a.sent],
    ["Opened", a.opened],
  ];
  return (
    <Overlay
      title={a.title}
      subtitle={a.type}
      onClose={onClose}
      footer={
        <>
          <Button onClick={onClose}>Close</Button>
          <Writable>
            {editable && <LinkButton href={`/notifications/${a.id}/edit`}>Edit {a.status === "draft" ? "draft" : "schedule"}</LinkButton>}
            <LinkButton href="/notifications/compose">Reuse as new</LinkButton>
          </Writable>
        </>
      }
    >
      {a.body && (
        <div className="mb-4">
          <p className="text-[14px] text-ink-tertiary">Message</p>
          <p className="mt-0.5 whitespace-pre-wrap text-[14px] leading-5 text-ink">{a.body}</p>
        </div>
      )}
      <dl className="grid grid-cols-2 gap-4 text-[14px]">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-ink-tertiary">{label}</dt>
            <dd className="mt-0.5 font-medium text-ink">{value}</dd>
          </div>
        ))}
      </dl>
    </Overlay>
  );
}
