"use client";

import { useState, useTransition } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, PageBody, SettingRow, WriteGate } from "@/components/ui";
import { saveBookingRules } from "../actions";
import type { Booking } from "../api";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

const categories = [
  { name: "Airlines", plan: "Paid · from €8,000 annual fee", rate: "0.5%" },
  { name: "Hotel chains", plan: "Paid · from €6,000 annual fee", rate: "0.5%" },
  { name: "Independent hotels", plan: "Paid · €1,200 annual fee", rate: "1.5%" },
  { name: "Cruises", plan: "Paid · €8,000 annual fee", rate: "0.5%" },
  { name: "Tour operators", plan: "Paid · €3,000 annual fee", rate: "1.5%" },
  { name: "Car rental", plan: "Paid · €3,000 annual fee", rate: "1.0%" },
  { name: "Individual guides", plan: "Free plan · no annual fee", rate: "2%" },
  { name: "Tourist bodies and DMOs", plan: "Free plan · training agreement", rate: "See contract" },
];

type Rules = { min: string; window: string; dup: string };

const ruleRows: { key: keyof Rules; title: string; hint: string; unit: string }[] = [
  { key: "min", title: "Minimum booking value", hint: "Below this, no miles are issued", unit: "EUR" },
  { key: "window", title: "Window to register", hint: "Days after travel ends", unit: "days" },
  { key: "dup", title: "Duplicate detection", hint: "Same supplier reference inside this window is flagged", unit: "days" },
];

const toRules = (b: Booking): Rules => ({
  min: String(b.minValueEurMinor / 100),
  window: String(b.registrationWindowDays),
  dup: String(b.duplicateWindowDays),
});

export function CategoriesSettings({ booking }: { booking: Booking }) {
  const [rules, setRules] = useState<Rules>(toRules(booking));
  const [saved, setSaved] = useState<Rules>(toRules(booking));
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState(false);
  const [pending, startSave] = useTransition();
  const dirty = ruleRows.some((r) => rules[r.key] !== saved[r.key]);

  function save() {
    setDone(false);
    const min = Number(rules.min);
    const window = Number(rules.window);
    const dup = Number(rules.dup);
    if (!rules.min || !(min >= 0)) {
      return setError("Enter the minimum booking value in euros, for example 50 or 12.50.");
    }
    if (!Number.isInteger(window) || window < 0 || window > 3650) return setError("The registration window is a whole number of days, 0 to 3650.");
    if (!Number.isInteger(dup) || dup < 1 || dup > 3650) return setError("The duplicate window is a whole number of days, 1 to 3650.");
    setError(undefined);
    startSave(async () => {
      const result = await saveBookingRules({ minValueEurMinor: Math.round(min * 100), registrationWindowDays: window, duplicateWindowDays: dup });
      if (result.ok) {
        setSaved(rules);
        setDone(true);
      } else setError(result.error);
    });
  }

  return (
    <>
      <PageMeta title="Settings" subtitle="Supplier categories and the rules bookings are checked against" />
      <PageBody className="!pt-8">
        <SettingsTabs />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <SectionTitle title="Supplier categories" hint="Decides the default plan and commission rate" />
            {categories.map((c) => (
              <SettingRow key={c.name} title={c.name} hint={c.plan}>
                {c.rate}
              </SettingRow>
            ))}
          </Card>
          <div className="flex flex-col gap-4">
            <Callout title="Category is a default">
              A free plan waives the annual fee only. Guides still owe 2% on every booking. Tourist bodies and DMOs are a training arrangement — confirm their sponsor budget per campaign rather than assuming a rate.
            </Callout>
            <Callout title="Never hard-code these">
              Every figure on this page is a setting. The client has said rates will change, so none of this belongs in code.
            </Callout>
            <Card>
              <SectionTitle title="Booking rules" hint="Checked before a booking can be registered" />
              {ruleRows.map((r) => (
                <SettingRow key={r.key} title={r.title} hint={r.hint}>
                  <SettingInput
                    widthClass="sm:w-24"
                    aria-label={r.title}
                    className="text-center"
                    inputMode="decimal"
                    value={rules[r.key]}
                    onChange={(e) => {
                      setDone(false);
                      setRules((prev) => ({ ...prev, [r.key]: e.target.value.replace(/[^0-9.]/g, "") }));
                    }}
                  />
                  <span className="mt-1 block text-center text-[12px] font-normal text-ink-tertiary">{r.unit}</span>
                </SettingRow>
              ))}
              <WriteGate>
                <div className="flex flex-col gap-3 border-t border-hairline px-5 py-3.5">
                  <p className="text-[14px] leading-5 text-ink-tertiary">Applies to bookings registered from now on.</p>
                  {error && (
                    <p role="alert" className="rounded-xl bg-error-subtle px-4 py-3 text-[14px] leading-5 text-error-ink">
                      {error}
                    </p>
                  )}
                  {done && (
                    <p role="status" className="text-[14px] font-medium text-success-ink">
                      Booking rules saved
                    </p>
                  )}
                  <div className="flex justify-end">
                    <Button variant="primary" onClick={save} disabled={!dirty || pending}>
                      {pending ? "Saving…" : "Save rules"}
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
