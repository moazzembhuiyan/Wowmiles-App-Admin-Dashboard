import { Card, CardHeader, Input, Select, SettingRow } from "@/components/ui";
import { formatNotice, noticeOptions } from "../data/availability";
import type { ListingDraft } from "../data/listings";

type Props = {
  draft: ListingDraft;
  onChange: <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => void;
};

const textControl = "sm:w-72";

/** "Conditions": what the agent is shown before they redeem. */
export function ListingConditionsCard({ draft, onChange }: Props) {
  const cancellationOptions = noticeOptions.includes(draft.cancellationHours)
    ? noticeOptions
    : [...noticeOptions, draft.cancellationHours].sort((a, b) => a - b);

  return (
    <Card>
      <CardHeader title="Conditions" subtitle="Shown before the agent redeems" />
      <div className="pb-1.5">
        <SettingRow title="Included">
          <Input aria-label="Included" className={textControl} value={draft.included} onChange={(e) => onChange("included", e.target.value)} />
        </SettingRow>
        <SettingRow title="Not included">
          <Input aria-label="Not included" className={textControl} value={draft.notIncluded} onChange={(e) => onChange("notIncluded", e.target.value)} />
        </SettingRow>
        <SettingRow title="Cancellation" hint="Free before that">
          <Select
            aria-label="Free cancellation window"
            className="sm:w-40"
            value={draft.cancellationHours}
            onChange={(e) => onChange("cancellationHours", Number(e.target.value))}
          >
            {cancellationOptions.map((h) => (
              <option key={h} value={h}>
                {formatNotice(h)}
              </option>
            ))}
          </Select>
        </SettingRow>
        <SettingRow title="What you need from the agent">
          <Input
            aria-label="What you need from the agent"
            className={textControl}
            value={draft.needFromAgent}
            onChange={(e) => onChange("needFromAgent", e.target.value)}
          />
        </SettingRow>
      </div>
    </Card>
  );
}
