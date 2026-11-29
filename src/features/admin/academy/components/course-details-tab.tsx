"use client";

import { useState } from "react";
import { Upload } from "lucide-react";
import { Callout, Field, FormCard, Input, SelectField, Textarea, controlClass } from "@/components/ui";
import { TabLayout } from "@/features/admin/academy/components/editor-parts";
import type { PartnerOption } from "@/features/admin/vendors/options";
import { courseCategories } from "@/features/admin/academy/types";

export type CourseForm = {
  title: string;
  partner: string;
  category: string;
  description: string;
  cover: string;
  minutes: string;
  miles: string;
};

export type CourseErrors = Partial<Record<"title" | "description" | "cover" | "miles", string>>;

type CourseDetailsTabProps = {
  form: CourseForm;
  errors: CourseErrors;
  partners: PartnerOption[];
  onChange: (key: keyof CourseForm, value: string) => void;
};

export function CourseDetailsTab({ form, errors, partners, onChange }: CourseDetailsTabProps) {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const upload = async (file: File) => {
    setUploading(true);
    setUploadError("");
    try {
      const body = new FormData();
      body.set("file", file);
      const res = await fetch("/academy/upload", { method: "POST", body });
      const json = (await res.json().catch(() => null)) as { url?: string; error?: string } | null;
      if (!res.ok || !json?.url) setUploadError(json?.error ?? "The upload failed. Try again.");
      else onChange("cover", json.url);
    } catch {
      setUploadError("The upload failed. Try again.");
    }
    setUploading(false);
  };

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
      <FormCard title="Course" subtitle="What agents see in the catalogue. Fields marked * are required.">
        <Field label="Course title *" error={errors.title}>
          <Input
            size="lg"
            invalid={!!errors.title}
            value={form.title}
            placeholder="Name this course"
            onChange={(e) => onChange("title", e.target.value)}
          />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <SelectField size="lg" label="Partner" options={[{ value: "", label: "WowMiles (no partner)" }, ...partners.map((p) => ({ value: p.id, label: p.name }))]} value={form.partner} onChange={(e) => onChange("partner", e.target.value)} />
          <SelectField
            size="lg"
            label="Category"
            options={courseCategories}
            value={form.category}
            onChange={(e) => onChange("category", e.target.value)}
          />
        </div>
        <Field label="Description *" error={errors.description}>
          <Textarea rows={2} invalid={!!errors.description} value={form.description} onChange={(e) => onChange("description", e.target.value)} />
        </Field>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field label="Cover image *" hint="Required. JPG or PNG." error={uploadError || errors.cover}>
            <span className={`${controlClass({ size: "lg" })} flex cursor-pointer items-center gap-3`}>
              <Upload size={18} className="shrink-0 text-ink-tertiary" />
              <span className={`truncate ${form.cover ? "" : "text-ink-tertiary"}`}>{uploading ? "Uploading..." : form.cover ? (form.cover.split("/").pop() ?? form.cover) : "Upload an image"}</span>
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) void upload(file);
                }}
              />
            </span>
          </Field>
          <Field label="Estimated time">
            <Input size="lg" value={form.minutes} onChange={(e) => onChange("minutes", e.target.value)} />
          </Field>
        </div>
      </FormCard>
      <FormCard title="Miles" subtitle="What finishing this course pays">
        <Field label="Miles on completion *" error={errors.miles} hint="Paid once per agent, only when the quiz is passed">
          <Input size="lg" inputMode="numeric" value={form.miles} onChange={(e) => onChange("miles", e.target.value.replace(/\D/g, ""))} />
        </Field>
      </FormCard>
    </TabLayout>
  );
}
