"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, PageBody, SettingRow, WriteGate } from "@/components/ui";
import { usePublishProgramChangeMutation, type ProgramConfig } from "@/redux/api/settingsApi";
import { getApiErrorMessage } from "@/utils/customMessage";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

const formatPoints = (n: string) => (Number(n) || 0).toLocaleString("en-US");
const SAMPLE_BOOKING_EUR = 1000;
const fmtPct = (n: number) => `${Number(n.toFixed(2))}%`;

export function ProgrammeSettings({ config }: { config: ProgramConfig }) {
  const { milesPerEur, statusPointsPerMile, tiers, booking } = config;
  const editable = tiers.slice(1);
  const initial = Object.fromEntries(editable.map((t) => [t.key, String(t.minPoints)]));
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [saved, setSaved] = useState(initial);
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState(false);
  const [publish, { isLoading: pending }] = usePublishProgramChangeMutation();

  const ratePct = booking.defaultEarnPer1000Eur / (milesPerEur * 10);
  const pointsPerBooking = SAMPLE_BOOKING_EUR * (ratePct / 100) * milesPerEur * statusPointsPerMile;
  const sampleEur = 3200;
  const sampleCommission = sampleEur * (ratePct / 100);
  const dirty = editable.some((t) => values[t.key] !== saved[t.key]);

  function save() {
    setDone(false);
    const nums = editable.map((t) => Number(values[t.key]));
    if (nums.some((n, i) => !values[editable[i].key] || n <= (i === 0 ? 0 : nums[i - 1]))) {
      return setError("Each level must start above the one before it.");
    }
    setError(undefined);
    publish({ thresholds: Object.fromEntries(editable.map((t, i) => [t.key, nums[i]])) })
      .unwrap()
      .then(() => {
        setSaved(values);
        setDone(true);
      })
      .catch((err) => setError(getApiErrorMessage(err)));
  }

  return (
    <>
      <PageMeta title="Settings" subtitle="Programme rules and your own account" />
      <PageBody className="!pt-8">
        <SettingsTabs />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <SectionTitle title="How a booking becomes miles" hint="Applies to every supplier unless their contract overrides it" />
            <SettingRow title="Default commission rate" hint="Set per supplier in their contract">{fmtPct(ratePct)} of booking value</SettingRow>
            <SettingRow title="Funding" hint="All commission funds the agent's miles">100%</SettingRow>
            <SettingRow title="Mile value to agents" hint="Fixed platform-wide">€{(1 / milesPerEur).toFixed(2)}</SettingRow>
            <SettingRow title="Conversion" hint="Miles issued per €1 of commission">{milesPerEur} miles per €1</SettingRow>
            <p className="px-5 pb-5 text-[14px] leading-5 text-ink-tertiary">
              A €{sampleEur.toLocaleString("en-US")} booking at {fmtPct(ratePct)} pays €{Number(sampleCommission.toFixed(2))} commission, which funds{" "}
              {Math.round(sampleCommission * milesPerEur).toLocaleString("en-US")} miles for the agent.
            </p>
          </Card>

          <div className="flex flex-col gap-4">
            <Callout tone="warning" title="Changes apply forward only">
              Miles already issued keep the rate they were earned at. Changing the conversion never reprices an existing balance.
            </Callout>
            <Card>
              <SectionTitle title="Status thresholds" hint="Status points are earned 1 per mile and are never spent" />
              <SettingRow title={tiers[0].name} hint="Starting level">
                <ThresholdInput value="0" disabled label={`${tiers[0].name} threshold`} />
              </SettingRow>
              {editable.map((t) => (
                <SettingRow
                  key={t.key}
                  title={t.name}
                  hint={`≈ ${Math.round(Number(values[t.key] || 0) / pointsPerBooking)} bookings at €${SAMPLE_BOOKING_EUR.toLocaleString("en-US")} and ${fmtPct(ratePct)}`}
                >
                  <ThresholdInput
                    value={values[t.key]}
                    onChange={(v) => {
                      setDone(false);
                      setValues((prev) => ({ ...prev, [t.key]: v }));
                    }}
                    label={`${t.name} threshold`}
                  />
                </SettingRow>
              ))}
              <WriteGate>
                <div className="flex flex-col gap-3 border-t border-hairline px-5 py-3.5">
                  <p className="text-[14px] leading-5 text-ink-tertiary">Applies to new activity. Agents already placed in a level keep it until their points change.</p>
                  {error && (
                    <p role="alert" className="rounded-xl bg-error-subtle px-4 py-3 text-[14px] leading-5 text-error-ink">
                      {error}
                    </p>
                  )}
                  {done && (
                    <p role="status" className="text-[14px] font-medium text-success-ink">
                      Thresholds saved
                    </p>
                  )}
                  <div className="flex justify-end">
                    <Button variant="primary" onClick={save} disabled={!dirty || pending}>
                      {pending ? "Saving…" : "Save thresholds"}
                    </Button>
                  </div>
                </div>
              </WriteGate>
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}

function ThresholdInput({
  value,
  onChange,
  disabled,
  label,
}: {
  value: string;
  onChange?: (v: string) => void;
  disabled?: boolean;
  label: string;
}) {
  return (
    <div className="flex items-center gap-4">
      <SettingInput
        widthClass="w-20"
        aria-label={label}
        inputMode="numeric"
        disabled={disabled}
        className="text-center disabled:bg-surface"
        value={disabled ? value : formatPoints(value)}
        onChange={(e) => onChange?.(e.target.value.replace(/\D/g, ""))}
      />
      <span className="text-[14px] font-normal text-ink-tertiary">points</span>
    </div>
  );
}
