"use client";

import { useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Callout, Card, PageBody, SettingRow } from "@/components/ui";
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

const ruleRows: { key: keyof Rules; title: string; hint: string }[] = [
  { key: "min", title: "Minimum booking value", hint: "Below this, no miles are issued" },
  { key: "window", title: "Window to register", hint: "Days after travel ends" },
  { key: "dup", title: "Duplicate detection", hint: "Same supplier reference inside this window is flagged" },
];

export function CategoriesSettings() {
  const [rules, setRules] = useState<Rules>({ min: "€50", window: "30 days", dup: "90 days" });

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
                    value={rules[r.key]}
                    onChange={(e) => setRules((prev) => ({ ...prev, [r.key]: e.target.value }))}
                  />
                </SettingRow>
              ))}
            </Card>
          </div>
        </div>
      </PageBody>
    </>
  );
}
