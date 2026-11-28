"use client";

import { Upload } from "lucide-react";
import { Callout, Field, FormCard, Input, SelectField, Textarea, controlClass } from "@/components/ui";
import { TabLayout } from "@/features/admin/academy/components/editor-parts";
import { courseCategories, coursePartners } from "@/features/admin/academy/data/academy";

export type CourseForm = {
  title: string;
  partner: string;
  category: string;
  description: string;
  cover: string;
  minutes: string;
  miles: string;
};

type CourseDetailsTabProps = {
  form: CourseForm;
  titleError: string;
  onChange: (key: keyof CourseForm, value: string) => void;
};

export function CourseDetailsTab({ form, titleError, onChange }: CourseDetailsTabProps) {
  return (
    <TabLayout
      aside={
        <>
          <Callout tone="info" title="Beverly funds these">
            Academy miles do not come from a supplier commission. They are a cost Beverly carries to get agents trained, so the amount is a budgeting
            decision.
          </Callout>
          <Callout tone="neutral" title="Paid once">
            An agent cannot retake a course for more miles. Reruns are allowed for learning, but the ledger only credits the first pass.
          </Callout>
        </>
      }
    >
      <FormCard title="Course" subtitle="What agents see in the catalogue">
        <Field label="Course title" error={titleError}>
          <Input
            size="lg"
            invalid={!!titleError}
            value={form.title}
            placeholder="Name this course"
            onChange={(e) => onChange("title", e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField size="lg" label="Partner" options={coursePartners} value={form.partner} onChange={(e) => onChange("partner", e.target.value)} />
          <SelectField
            size="lg"
            label="Category"
            options={courseCategories}
            value={form.category}
            onChange={(e) => onChange("category", e.target.value)}
          />
        </div>
        <Field label="Description">
          <Textarea rows={2} value={form.description} onChange={(e) => onChange("description", e.target.value)} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Cover image">
            <span className={`${controlClass({ size: "lg" })} flex cursor-pointer items-center gap-3`}>
              <Upload size={18} className="shrink-0 text-ink-tertiary" />
              <span className={`truncate ${form.cover ? "" : "text-ink-tertiary"}`}>{form.cover || "Upload an image"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => e.target.files?.[0] && onChange("cover", e.target.files[0].name)}
              />
            </span>
          </Field>
          <Field label="Estimated time">
            <Input size="lg" value={form.minutes} onChange={(e) => onChange("minutes", e.target.value)} />
          </Field>
        </div>
      </FormCard>
      <FormCard title="Miles" subtitle="What finishing this course pays">
        <Field label="Miles on completion" hint="Paid once per agent, only when the quiz is passed">
          <Input size="lg" inputMode="numeric" value={form.miles} onChange={(e) => onChange("miles", e.target.value.replace(/\D/g, ""))} />
        </Field>
      </FormCard>
    </TabLayout>
  );
}
