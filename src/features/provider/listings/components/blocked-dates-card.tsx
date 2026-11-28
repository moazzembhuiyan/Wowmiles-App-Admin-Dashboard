import { Trash2 } from "lucide-react";
import { Button, Card, CardHeader } from "@/components/ui";
import { formatRange, type BlockedDate } from "../data/availability";

type Props = {
  blocked: BlockedDate[];
  onAdd: () => void;
  onRemove: (block: BlockedDate) => void;
};

/** "Blocked dates": ranges agents cannot pick, with remove and add actions. */
export function BlockedDatesCard({ blocked, onAdd, onRemove }: Props) {
  return (
    <Card>
      <CardHeader title="Blocked dates" subtitle="Agents cannot pick these" />
      {blocked.length === 0 ? (
        <div className="flex flex-col items-center gap-3 px-5 pb-8 pt-4 text-center">
          <p className="text-[14px] text-ink-tertiary">No dates are blocked. Every day in your normal week can be booked.</p>
          <Button onClick={onAdd}>Block a date</Button>
        </div>
      ) : (
        <ul className="pb-1.5">
          {blocked.map((b) => (
            <li key={b.id} className="flex items-center justify-between gap-4 border-t border-hairline px-5 py-3 first:border-t-0">
              <div className="min-w-0">
                <p className="text-[16px] font-medium leading-6 text-ink">{formatRange(b.from, b.to)}</p>
                {b.reason && <p className="text-[14px] leading-5 text-ink-tertiary">{b.reason}</p>}
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <span className="hidden text-[14px] font-medium text-ink sm:inline">Fully blocked</span>
                <button
                  type="button"
                  aria-label={`Unblock ${formatRange(b.from, b.to)}`}
                  onClick={() => onRemove(b)}
                  className="flex size-8 items-center justify-center rounded-lg text-ink-tertiary hover:bg-surface-alt hover:text-error-ink"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
