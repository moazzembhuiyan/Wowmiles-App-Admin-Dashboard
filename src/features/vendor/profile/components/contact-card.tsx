import { Field, FormCard, Input } from "@/components/ui";
import type { CompanyCardProps } from "@/features/vendor/profile/data/company";

export function ContactCard({ form, errors, onChange }: CompanyCardProps) {
  return (
    <FormCard title="Contact" subtitle="Where Beverly reaches you">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Primary contact" error={errors.contactName}>
          <Input
            value={form.contactName}
            invalid={!!errors.contactName}
            autoComplete="name"
            onChange={(e) => onChange("contactName", e.target.value)}
          />
        </Field>
        <Field label="Email" error={errors.email}>
          <Input
            type="email"
            value={form.email}
            invalid={!!errors.email}
            autoComplete="email"
            onChange={(e) => onChange("email", e.target.value)}
          />
        </Field>
        <Field label="Phone" error={errors.phone}>
          <Input
            type="tel"
            value={form.phone}
            invalid={!!errors.phone}
            autoComplete="tel"
            onChange={(e) => onChange("phone", e.target.value)}
          />
        </Field>
        <Field label="Support email" error={errors.supportEmail}>
          <Input
            type="email"
            value={form.supportEmail}
            invalid={!!errors.supportEmail}
            onChange={(e) => onChange("supportEmail", e.target.value)}
          />
        </Field>
      </div>
    </FormCard>
  );
}
