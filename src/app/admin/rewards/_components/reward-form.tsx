"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import {
  Button,
  Callout,
  Field,
  FormFrame,
  Input,
  LinkButton,
  Panel,
  SelectField,
  SuccessModal,
} from "@/components/ui";
import {
  milesPlusCash,
  rewardCategories,
  rewardFulfilments,
  rewardVisibility,
  type RewardFormValues,
} from "./types";
import { useRewardActions } from "./actions";
import { PriceNote } from "./price-note";

type Errors = Partial<Record<"name" | "miles" | "cost" | "stock" | "form", string>>;

const num = (s: string) => Number(s.replace(/[€,\s]/g, ""));

export function RewardForm({ initial }: { initial?: RewardFormValues }) {
  const router = useRouter();
  const editing = !!initial;
  const { createReward, updateReward } = useRewardActions();
  const [name, setName] = useState(initial?.name ?? "");
  const [category, setCategory] = useState(initial?.category ?? "Travel");
  const [fulfilment, setFulfilment] = useState(initial?.fulfilment ?? "Instant voucher");
  const [miles, setMiles] = useState(initial?.miles ?? "");
  const [cost, setCost] = useState(initial?.cost ?? "");
  const [cash, setCash] = useState(initial && !initial.allowMilesCash ? "Not allowed" : "Allowed");
  const [stock, setStock] = useState(initial?.stock ?? "");
  const [visible, setVisible] = useState(initial?.visibleTo ?? "All agents");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState(false);

  const value = Number.isFinite(num(miles)) && num(miles) > 0 ? num(miles) * 0.1 : null;

  const costValue = cost.trim() === "" ? NaN : num(cost);
  const belowCost = value !== null && Number.isFinite(costValue) && costValue > value;

  const [pending, start] = useTransition();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the reward name.";
    if (!(num(miles) > 0)) next.miles = "Enter a mile price above 0.";
    if (cost.trim() === "" || !(num(cost) >= 0)) next.cost = "Enter what the reward costs Beverly.";
    if (!(editing && stock.trim() === "") && (!Number.isInteger(num(stock)) || num(stock) < 0 || stock.trim() === "")) {
      next.stock = "Enter the available stock.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    start(async () => {
      const base = {
        name: name.trim(),
        category,
        fulfilment,
        miles: num(miles),
        costEur: num(cost),
        allowMilesCash: cash === "Allowed",
        visibleTo: visible,
      };
      const res = initial
        ? await updateReward(initial.id, { ...base, stock: stock.trim() === "" ? null : num(stock) })
        : await createReward({ ...base, stock: num(stock) });
      if (res.ok) setCreated(true);
      else setErrors({ form: res.error });
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/admin/rewards" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button type="submit" variant="primary" size="lg" pending={pending}>
              {editing ? "Save changes" : "Create reward"}
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="Reward" subtitle="How it appears in the agent catalogue">
              <div className="flex flex-col gap-5">
                <Field label="Reward name" error={errors.name}>
                  <Input size="lg"
                    value={name}
                    invalid={!!errors.name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Airport lounge access pass"
                  />
                </Field>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <SelectField size="lg" label="Category" value={category} options={rewardCategories} onChange={(e) => setCategory(e.target.value)} />
                  <SelectField size="lg" label="Fulfilment" value={fulfilment} options={rewardFulfilments} onChange={(e) => setFulfilment(e.target.value)} />
                </div>
              </div>
            </Panel>

            <Panel title="Pricing and availability" subtitle="Miles are worth €0.10 each">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field
                  label="Mile price"
                  error={errors.miles}
                  hint={belowCost ? `Below cost: worth €${value?.toLocaleString("en")} against a €${costValue.toLocaleString("en")} cost` : value ? `Releases €${value.toLocaleString("en")} of value to the agent` : "Releases value to the agent"}
                >
                  <Input size="lg"
                    value={miles}
                    invalid={!!errors.miles}
                    onChange={(e) => setMiles(e.target.value)}
                    placeholder="400"
                    inputMode="numeric"
                  />
                </Field>
                <Field label="Our cost" error={errors.cost} hint="What Beverly pays the supplier">
                  <Input size="lg"
                    value={cost}
                    invalid={!!errors.cost}
                    onChange={(e) => setCost(e.target.value)}
                    placeholder="€40"
                    inputMode="decimal"
                  />
                </Field>
                <SelectField size="lg" label="Miles plus cash" value={cash} options={milesPlusCash} onChange={(e) => setCash(e.target.value)} />
                <Field label="Stock" error={errors.stock} hint={editing ? "Leave empty for unlimited stock" : undefined}>
                  <Input size="lg"
                    value={stock}
                    invalid={!!errors.stock}
                    onChange={(e) => setStock(e.target.value)}
                    placeholder="250"
                    inputMode="numeric"
                  />
                </Field>
                <div className="sm:col-span-2">
                  <SelectField
                    size="lg"
                    label="Visible to"
                    hint="Silver, Gold and Platinum, or restrict to a tier"
                    value={visible}
                    options={rewardVisibility}
                    onChange={(e) => setVisible(e.target.value)}
                  />
                </div>
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            {belowCost && (
              <Callout tone="warning" title="Priced below cost">
                {num(miles).toLocaleString("en")} miles is worth €{value?.toLocaleString("en")} (10 miles = €1), less than the €{costValue.toLocaleString("en")} this reward costs Beverly. You can still save it.
              </Callout>
            )}
            {errors.form && (
              <Callout tone="error" title={editing ? "Could not save the reward" : "Could not create the reward"}>
                {errors.form}
              </Callout>
            )}
            <PriceNote />
            <Callout tone="neutral" title="Vouchers can expire">
              The voucher issued at redemption may carry an expiry date. The miles themselves never
              expire.
            </Callout>
          </div>
        </div>
      </FormFrame>

      {created && (
        <SuccessModal
          title={editing ? "Reward updated" : "Reward created"}
          body={
            editing
              ? `${name.trim()} is saved at ${num(miles).toLocaleString("en")} miles.`
              : `${name.trim()} is in the catalogue at ${num(miles).toLocaleString("en")} miles. Agents with enough available miles can redeem it now.`
          }
          secondary="View reward"
          onSecondary={() => router.push("/admin/rewards")}
          onDone={() => router.push("/admin/rewards")}
        />
      )}
    </form>
  );
}
