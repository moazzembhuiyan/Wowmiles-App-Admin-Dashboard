import { Field, FormCard, Input, SelectField, Textarea } from "@/components/ui";
import { DESCRIPTION_LIMIT, countries, providerCategory } from "@/features/provider/profile/data/profile";
import type { ProfileSectionProps } from "./profile-types";

export function CompanyCard({ form, errors, onChange }: ProfileSectionProps) {
  return (
    <FormCard title="Company">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Trading name" error={errors.tradingName}>
          <Input size="lg" invalid={!!errors.tradingName} value={form.tradingName} onChange={(e) => onChange("tradingName", e.target.value)} />
        </Field>
        <Field label="Category" hint="Set by Beverly">
          <Input size="lg" readOnly disabled value={providerCategory} className="bg-surface-alt text-ink-tertiary" />
        </Field>
        <Field label="City" error={errors.city}>
          <Input size="lg" invalid={!!errors.city} value={form.city} onChange={(e) => onChange("city", e.target.value)} />
        </Field>
        <SelectField size="lg" label="Country" options={countries} value={form.country} onChange={(e) => onChange("country", e.target.value)} />
      </div>
      <Field
        label="What agents see"
        error={errors.description}
        hint={`${form.description.length}/${DESCRIPTION_LIMIT} characters`}
      >
        <Textarea
          rows={3}
          invalid={!!errors.description}
          value={form.description}
          onChange={(e) => onChange("description", e.target.value)}
        />
      </Field>
    </FormCard>
  );
}
