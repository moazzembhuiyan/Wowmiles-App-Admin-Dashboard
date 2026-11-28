import { Card, CardHeader, Input, Select, SettingRow } from "@/components/ui";
import { cn } from "@/lib/cn";
import { formatDays, formatExcluded, formatNotice, noticeOptions, weekdays, type Availability } from "../data/availability";

export type WeekErrors = Partial<Record<"days" | "departure" | "places", string>>;

type Props = {
  value: Availability;
  errors: WeekErrors;
  onChange: <K extends "days" | "departure" | "places" | "noticeHours">(key: K, value: Availability[K]) => void;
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
      <CardHeader title="Normal week" subtitle="Applies unless you block a date below" />
      <div className="pb-1.5">
        <SettingRow title="Runs on" hint={errors.days ? undefined : formatExcluded(value.days)}>
          <div className="flex flex-col sm:items-end">
            <div role="group" aria-label="Days the listing runs" className="flex flex-wrap gap-1.5">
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
        <SettingRow title="Departure" hint="Pick-up starts 90 minutes before">
          <Input
            type="time"
            aria-label="Departure time"
            className="sm:w-36"
            invalid={!!errors.departure}
            value={value.departure}
            onChange={(e) => onChange("departure", e.target.value)}
          />
          <ErrorText>{errors.departure}</ErrorText>
        </SettingRow>
        <SettingRow title="Places per departure" hint="Across all agencies">
          <Input
            type="number"
            inputMode="numeric"
            min={1}
            aria-label="Places per departure"
            className="sm:w-36"
            invalid={!!errors.places}
            value={Number.isNaN(value.places) ? "" : value.places}
            onChange={(e) => onChange("places", e.target.value === "" ? NaN : Number(e.target.value))}
          />
          <ErrorText>{errors.places}</ErrorText>
        </SettingRow>
        <SettingRow title="Notice needed" hint="Requests inside this are declined automatically">
          <Select
            aria-label="Notice needed"
            className="sm:w-36"
            value={value.noticeHours}
            onChange={(e) => onChange("noticeHours", Number(e.target.value))}
          >
            {noticeOptions.map((h) => (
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
