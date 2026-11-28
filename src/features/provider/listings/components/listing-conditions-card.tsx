import { Card, CardHeader, Input, Select, SettingRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatNotice, noticeOptions } from "../data/availability";
import { REQUIRED_INFO_LABELS, type ListingDraft, type RequiredInfo } from "../data/listings";

type Props = {
  draft: ListingDraft;
  /** Booking details can only be requested on listings the provider confirms. */
  canAskInfo?: boolean;
  onChange: <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => void;
};

const textControl = "sm:w-72";

/** "Conditions": what the agent is shown before they redeem. */
export function ListingConditionsCard({ draft, onChange, canAskInfo = true }: Props) {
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
        <SettingRow title="What you need from the agent" hint={canAskInfo ? undefined : "Only for listings you confirm"}>
          <div role="group" aria-label="Details the agent must send" className="flex flex-wrap gap-1.5 sm:justify-end">
            {(Object.keys(REQUIRED_INFO_LABELS) as (keyof RequiredInfo)[]).map((key) => {
              const on = draft.requiredInfo[key];
              return (
                <button
                  key={key}
                  type="button"
                  aria-pressed={on}
                  disabled={!canAskInfo}
                  onClick={() => onChange("requiredInfo", { ...draft.requiredInfo, [key]: !on })}
                  className={cn(
                    "h-9 rounded-lg border px-2.5 text-[13px] font-semibold transition-colors disabled:opacity-50",
                    on ? "border-brand bg-brand text-white" : "border-hairline bg-surface text-ink-tertiary hover:bg-surface-alt",
                  )}
                >
                  {REQUIRED_INFO_LABELS[key]}
                </button>
              );
            })}
          </div>
        </SettingRow>
        <SettingRow title="Suggested miles price" hint="Optional. Beverly sets the final price">
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            aria-label="Suggested miles price"
            className="sm:w-40"
            value={draft.proposedMiles ?? ""}
            onChange={(e) => onChange("proposedMiles", e.target.value === "" ? null : Number(e.target.value))}
          />
        </SettingRow>
      </div>
    </Card>
  );
}
