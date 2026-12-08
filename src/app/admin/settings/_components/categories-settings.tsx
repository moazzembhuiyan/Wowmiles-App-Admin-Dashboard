"use client";

import { useState } from "react";
import type { CommissionCategory } from "../../finance/_data/finance";
import { earnPer1000Eur, rateError } from "../../finance/_components/mappers";
import { OverrideDialog } from "../../finance/_components/override-dialog";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, PageBody, SettingRow, WriteGate, useToast } from "@/components/ui";
import { useSetCategoryRateMutation } from "@/redux/api/financeApi";
import { usePublishProgramChangeMutation, type BookingRules as Booking } from "@/redux/api/settingsApi";
import { useSyncedState } from "@/lib/use-synced-state";
import { getApiErrorMessage } from "@/utils/customMessage";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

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

export function CategoriesSettings({ booking, categories: seed }: { booking: Booking; categories: CommissionCategory[] }) {
  const [categories, setCategories] = useSyncedState(seed);
  const [setCategoryRate] = useSetCategoryRateMutation();
  const [target, setTarget] = useState<CommissionCategory | null>(null);
  const { toast, show } = useToast();
  const [rules, setRules] = useState<Rules>(toRules(booking));
  const [saved, setSaved] = useState<Rules>(toRules(booking));
  const [error, setError] = useState<string | undefined>();
  const [done, setDone] = useState(false);
  const [publish, { isLoading: pending }] = usePublishProgramChangeMutation();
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
    publish({ booking: { minValueEurMinor: Math.round(min * 100), registrationWindowDays: window, duplicateWindowDays: dup } })
      .unwrap()
      .then(() => {
        setSaved(rules);
        setDone(true);
      })
      .catch((err) => setError(getApiErrorMessage(err)));
  }

  return (
    <>
      <PageMeta title="Settings" subtitle="Supplier categories and the rules bookings are checked against" />
      <PageBody className="!pt-8">
        <SettingsTabs />
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <Card>
            <SectionTitle title="Supplier categories" hint="Default commission rate per category, read from the live rates" />
            {categories.map((c) => (
              <SettingRow
                key={c.id}
                title={c.category}
                hint={`${c.vendors} ${c.vendors === 1 ? "vendor" : "vendors"} · ${c.ownRate ? "category rate" : "programme default"}`}
              >
                <span className="inline-flex items-center gap-3">
                  {c.rate}
                  <WriteGate>
                    <Button onClick={() => setTarget(c)} aria-label={`Edit default rate for ${c.category}`}>
                      Edit
                    </Button>
                  </WriteGate>
                </span>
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
      {target && (
        <OverrideDialog
          row={target}
          onClose={() => setTarget(null)}
          onSave={async (rate, reason) => {
            try {
              await setCategoryRate({ id: target.id, earnPer1000Eur: earnPer1000Eur(rate), reason }).unwrap();
            } catch (err) {
              return rateError(err);
            }
            setCategories((all) => all.map((x) => (x.id === target.id ? { ...x, rate, ownRate: true } : x)));
            show(`Default rate for ${target.category} set to ${rate}`);
            setTarget(null);
          }}
        />
      )}
      {toast}
    </>
  );
}
