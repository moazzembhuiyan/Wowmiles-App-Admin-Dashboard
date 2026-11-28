import { Field, FormCard, Input } from "@/components/ui";
import type { ProfileForm } from "@/features/provider/profile/data/profile";
import type { ProfileSectionProps } from "./profile-types";

type ContactField = { key: keyof ProfileForm; label: string; type?: string; autoComplete?: string };

const pairs: ContactField[][] = [
  [
    { key: "phone", label: "Phone", type: "tel", autoComplete: "tel" },
    { key: "email", label: "Email", type: "email", autoComplete: "email" },
  ],
  [
    { key: "website", label: "Website", type: "text", autoComplete: "url" },
    { key: "instagram", label: "Instagram" },
  ],
];

export function ContactCard({ form, errors, onChange }: ProfileSectionProps) {
  return (
    <FormCard title="How agents reach you" subtitle="Shown on your profile in the app">
      {pairs.map((pair) => (
        <div key={pair[0].key} className="grid gap-4 sm:grid-cols-2">
          {pair.map((f) => (
            <Field key={f.key} label={f.label} error={errors[f.key]}>
              <Input
                size="lg"
                type={f.type}
                autoComplete={f.autoComplete}
                invalid={!!errors[f.key]}
                value={form[f.key]}
                onChange={(e) => onChange(f.key, e.target.value)}
              />
            </Field>
          ))}
        </div>
      ))}
      <Field label="Opening hours" error={errors.hours}>
        <Input size="lg" invalid={!!errors.hours} value={form.hours} onChange={(e) => onChange("hours", e.target.value)} />
      </Field>
    </FormCard>
  );
}
