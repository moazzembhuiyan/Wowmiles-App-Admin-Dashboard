import { Field, FormCard, Input } from "@/components/ui";
import type { CompanyCardProps } from "@/features/vendor/profile/data/company";

export function BookingCard({ form, errors, onChange }: CompanyCardProps) {
  return (
    <FormCard title="Where agents book" subtitle="Bookings happen on your own site, not on WowMiles">
      <Field
        label="Booking link"
        error={errors.bookingLink}
        hint="Agents click through, book with you, then register it for miles"
      >
        <Input
          type="url"
          inputMode="url"
          value={form.bookingLink}
          invalid={!!errors.bookingLink}
          onChange={(e) => onChange("bookingLink", e.target.value)}
        />
      </Field>
    </FormCard>
  );
}
