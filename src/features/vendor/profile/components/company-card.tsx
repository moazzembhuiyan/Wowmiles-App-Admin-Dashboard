import { Field, FormCard, Input, SelectField, Textarea } from "@/components/ui";
import { COUNTRIES } from "@/features/vendor/apply/data/application";
import { DESCRIPTION_LIMIT, type CompanyCardProps } from "@/features/vendor/profile/data/company";

/** Locked fields only Beverly can change look like inputs but are not editable. */
const lockedClass = "bg-surface-alt text-ink-tertiary";

export function CompanyCard({ form, errors, onChange }: CompanyCardProps) {
  return (
    <FormCard title="Company" subtitle="Only Beverly can change the legal name">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Legal name">
          <Input value={form.legalName} readOnly className={lockedClass} />
        </Field>
        <Field label="Trading name" error={errors.tradingName}>
          <Input
            value={form.tradingName}
            invalid={!!errors.tradingName}
            onChange={(e) => onChange("tradingName", e.target.value)}
          />
        </Field>
        <SelectField
          label="Country"
          value={form.country}
          options={COUNTRIES}
          error={errors.country}
          onChange={(e) => onChange("country", e.target.value)}
        />
        <Field label="Category" hint="Set by Beverly">
          <Input value={form.category} readOnly className={lockedClass} />
        </Field>
      </div>
      <Field
        label="What agents see"
        error={errors.description}
        hint={`${form.description.length}/${DESCRIPTION_LIMIT} characters`}
      >
        <Textarea
          rows={3}
          value={form.description}
          invalid={!!errors.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </Field>
    </FormCard>
  );
}
