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
} from "@/features/admin/rewards/types";
import { createReward } from "@/features/admin/rewards/actions";
import { PriceNote } from "./price-note";

type Errors = Partial<Record<"name" | "miles" | "cost" | "stock" | "form", string>>;

const num = (s: string) => Number(s.replace(/[€,\s]/g, ""));

export function RewardForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [category, setCategory] = useState("Travel");
  const [fulfilment, setFulfilment] = useState("Instant voucher");
  const [miles, setMiles] = useState("");
  const [cost, setCost] = useState("");
  const [cash, setCash] = useState("Allowed");
  const [stock, setStock] = useState("");
  const [visible, setVisible] = useState("All agents");
  const [errors, setErrors] = useState<Errors>({});
  const [created, setCreated] = useState(false);

  const value = Number.isFinite(num(miles)) && num(miles) > 0 ? num(miles) * 0.1 : null;

  const [pending, start] = useTransition();
  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: Errors = {};
    if (!name.trim()) next.name = "Enter the reward name.";
    if (!(num(miles) > 0)) next.miles = "Enter a mile price above 0.";
    if (cost.trim() === "" || !(num(cost) >= 0)) next.cost = "Enter what the reward costs Beverly.";
    if (!Number.isInteger(num(stock)) || num(stock) < 0 || stock.trim() === "") {
      next.stock = "Enter the available stock.";
    }
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    start(async () => {
      const res = await createReward({
        name: name.trim(),
        category,
        fulfilment,
        miles: num(miles),
        costEur: num(cost),
        allowMilesCash: cash === "Allowed",
        stock: num(stock),
        visibleTo: visible,
      });
      if (res.ok) setCreated(true);
      else setErrors({ form: res.error });
    });
  };

  return (
    <form onSubmit={submit} noValidate>
      <FormFrame
        actions={
          <>
            <LinkButton href="/rewards" variant="secondary" size="lg">
              Cancel
            </LinkButton>
            <Button type="submit" variant="primary" size="lg" pending={pending}>
              Create reward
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
                  hint={value ? `Releases €${value.toLocaleString("en")} of value to the agent` : "Releases value to the agent"}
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
                <Field label="Stock" error={errors.stock}>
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
            {errors.form && (
              <Callout tone="error" title="Could not create the reward">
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
          title="Reward created"
          body={`${name.trim()} is in the catalogue at ${num(miles).toLocaleString("en")} miles. Agents with enough available miles can redeem it now.`}
          secondary="View reward"
          onSecondary={() => router.push("/rewards")}
          onDone={() => router.push("/rewards")}
        />
      )}
    </form>
  );
}
