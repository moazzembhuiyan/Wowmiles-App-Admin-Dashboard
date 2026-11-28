import { Button, LinkButton, Overlay } from "@/components/ui";
import { Writable } from "@/features/auth/can";
import type { Announcement } from "@/features/admin/notifications/data/notifications";

export function AnnouncementDetails({ announcement: a, onClose }: { announcement: Announcement; onClose: () => void }) {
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
            <LinkButton href="/notifications/compose">Reuse as new</LinkButton>
          </Writable>
        </>
      }
    >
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
