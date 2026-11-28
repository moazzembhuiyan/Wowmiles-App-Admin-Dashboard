import { Card, CardHeader, Field, Input, SelectField, Textarea } from "@/components/ui";
import { categories, type Category, type ListingDraft } from "../data/listings";

export type DraftErrors = Partial<Record<"title" | "location" | "duration", string>>;

type Props = {
  draft: ListingDraft;
  errors: DraftErrors;
  onChange: <K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) => void;
};

/** "What agents see": the catalogue copy for the listing. */
export function ListingContentCard({ draft, errors, onChange }: Props) {
  return (
    <Card>
      <CardHeader title="What agents see" subtitle="This is the listing in the WowMiles catalogue" />
      <div className="flex flex-col gap-4 px-5 pb-5 pt-0.5">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Title" error={errors.title}>
            <Input size="lg" value={draft.title} invalid={!!errors.title} onChange={(e) => onChange("title", e.target.value)} />
          </Field>
          <SelectField
            label="Category"
            size="lg"
            options={[...categories]}
            value={draft.category}
            onChange={(e) => onChange("category", e.target.value as Category)}
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Location" error={errors.location}>
            <Input size="lg" value={draft.location} invalid={!!errors.location} onChange={(e) => onChange("location", e.target.value)} />
          </Field>
          <Field label="Duration" error={errors.duration}>
            <Input size="lg" value={draft.duration} placeholder="e.g. 3 hours" invalid={!!errors.duration} onChange={(e) => onChange("duration", e.target.value)} />
          </Field>
        </div>
        <Field label="Description">
          <Textarea className="min-h-[112px]" value={draft.description} onChange={(e) => onChange("description", e.target.value)} />
        </Field>
      </div>
    </Card>
  );
}
