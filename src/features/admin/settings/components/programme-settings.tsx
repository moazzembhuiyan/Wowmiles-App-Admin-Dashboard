"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Callout, Card, PageBody, SettingRow } from "@/components/ui";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

const formatPoints = (n: string) => (Number(n) || 0).toLocaleString("en-US");

export function ProgrammeSettings() {
  const [gold, setGold] = useState("3000");
  const [platinum, setPlatinum] = useState("8000");

  return (
    <>
      <PageMeta title="Settings" subtitle="Programme rules and your own account" />
      <PageBody className="!pt-8">
        <SettingsTabs />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <SectionTitle title="How a booking becomes miles" hint="Applies to every supplier unless their contract overrides it" />
            <SettingRow title="Default commission rate" hint="Set per supplier in their contract">0.5% of booking value</SettingRow>
            <SettingRow title="Share that funds rewards" hint="Pays for the agent's miles">75%</SettingRow>
            <SettingRow title="Beverly platform share" hint="Kept as revenue">25%</SettingRow>
            <SettingRow title="Mile value to agents" hint="Fixed platform-wide">€0.10</SettingRow>
            <SettingRow title="Effective conversion" hint="Commission × 7.5">7.5 miles per €1</SettingRow>
            <p className="px-5 pb-5 text-[14px] leading-5 text-ink-tertiary">
              A €3,200 booking at 0.5% pays €16 commission. €12 of that funds 120 miles for the agent; €4 is Beverly&apos;s.
            </p>
          </Card>

          <div className="flex flex-col gap-4">
            <Callout tone="warning" title="Changes apply forward only">
              Miles already issued keep the rate they were earned at. Changing the conversion never reprices an existing balance.
            </Callout>
            <Card>
              <SectionTitle title="Status thresholds" hint="Status points are earned 1 per mile and are never spent" />
              <SettingRow title="Silver" hint="Starting level">
                <ThresholdInput value="0" disabled label="Silver threshold" />
              </SettingRow>
              <SettingRow title="Gold" hint="≈ 27 bookings at €1,000 and 1.5%">
                <ThresholdInput value={gold} onChange={setGold} label="Gold threshold" />
              </SettingRow>
              <SettingRow title="Platinum" hint="≈ 71 bookings at €1,000 and 1.5%">
                <ThresholdInput value={platinum} onChange={setPlatinum} label="Platinum threshold" />
              </SettingRow>
              <p className="sr-only" aria-live="polite">
                Gold at {formatPoints(gold)} points, Platinum at {formatPoints(platinum)} points
              </p>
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
