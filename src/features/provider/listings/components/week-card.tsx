import { Card, CardHeader, Input, Select, SettingRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDays, formatExcluded, formatNotice, noticeOptions, weekdays, type Availability } from "../data/availability";

export type WeekErrors = Partial<Record<"days" | "places", string>>;

type Props = {
  value: Availability;
  errors: WeekErrors;
  onChange: <K extends "days" | "places" | "noticeHours">(key: K, value: Availability[K]) => void;
};

function ErrorText({ children }: { children?: string }) {
  return children ? (
    <p role="alert" className="mt-1 text-[13px] leading-5 text-error-ink sm:text-right">
      {children}
    </p>
  ) : null;
}

/** "Normal week": the recurring schedule that applies unless a date is blocked. */
export function WeekCard({ value, errors, onChange }: Props) {
  const toggleDay = (index: number) =>
    onChange("days", value.days.includes(index) ? value.days.filter((d) => d !== index) : [...value.days, index]);

  return (
    <Card>
      <CardHeader title="Normal week" subtitle={`Applies to all your listings unless you block a date below. Times are in ${value.timezone}.`} />
      <div className="pb-1.5">
        <SettingRow title="Takes bookings on" hint={errors.days ? undefined : formatExcluded(value.days)}>
          <div className="flex flex-col sm:items-end">
            <div role="group" aria-label="Days you take bookings" className="flex flex-wrap gap-1.5">
              {weekdays.map((day, i) => {
                const on = value.days.includes(i);
                return (
                  <button
                    key={day}
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggleDay(i)}
                    className={cn(
                      "h-9 min-w-11 rounded-lg border px-2.5 text-[13px] font-semibold transition-colors",
                      on ? "border-brand bg-brand text-white" : "border-hairline bg-surface text-ink-tertiary hover:bg-surface-alt",
                    )}
                  >
                    {day}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[13px] text-ink-tertiary sm:text-right">{formatDays(value.days)}</p>
            <ErrorText>{errors.days}</ErrorText>
          </div>
        </SettingRow>
        <SettingRow title="Bookings per day" hint="Across all agencies. Empty means no limit">
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            aria-label="Bookings per day"
            className="sm:w-36"
            invalid={!!errors.places}
            value={value.places === null || Number.isNaN(value.places) ? "" : value.places}
            onChange={(e) => onChange("places", e.target.value === "" ? null : Number(e.target.value))}
          />
          <ErrorText>{errors.places}</ErrorText>
        </SettingRow>
        <SettingRow title="Notice needed" hint="Agents cannot book inside this window">
          <Select
            aria-label="Notice needed"
            className="sm:w-36"
            value={value.noticeHours}
            onChange={(e) => onChange("noticeHours", Number(e.target.value))}
          >
            {(noticeOptions.includes(value.noticeHours) ? noticeOptions : [...noticeOptions, value.noticeHours].sort((a, b) => a - b)).map((h) => (
              <option key={h} value={h}>
                {formatNotice(h)}
              </option>
            ))}
          </Select>
        </SettingRow>
      </div>
    </Card>
  );
}
