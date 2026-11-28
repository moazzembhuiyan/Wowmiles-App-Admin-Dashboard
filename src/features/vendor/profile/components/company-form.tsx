"use client";

import { useState } from "react";
import { Button, Callout, ConfirmModal, FormFrame, useToast } from "@/components/ui";
import { initialCompany, type CompanyCardProps, type CompanyErrors } from "@/features/vendor/profile/data/company";
import { isCompanyDirty, validateCompany } from "@/features/vendor/profile/data/company-validation";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { BookingCard } from "./booking-card";
import { CompanyCard } from "./company-card";
import { ContactCard } from "./contact-card";
import { LogoCard } from "./logo-card";
import { ProfileTabs } from "./profile-tabs";

/** Editable company profile with dirty tracking, validation and a sticky save bar. */
export function CompanyForm() {
  const { toast, show } = useToast();
  const [saved, setSaved] = useState(initialCompany);
  const [form, setForm] = useState(initialCompany);
  const [errors, setErrors] = useState<CompanyErrors>({});
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const dirty = isCompanyDirty(form, saved);
  useUnsavedWarning(dirty);

  const change: CompanyCardProps["onChange"] = (key, value) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = () => {
    const next = validateCompany(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setSaved(form);
    show("Company profile saved");
  };

  const discard = () => {
    setForm(saved);
    setErrors({});
    setConfirmingDiscard(false);
  };

  return (
    <FormFrame
      actions={
        <>
          {dirty && <span className="mr-auto text-[14px] font-medium text-warning-ink">You have unsaved changes</span>}
          <Button size="lg" disabled={!dirty} onClick={() => setConfirmingDiscard(true)}>
            Cancel
          </Button>
          <Button size="lg" variant="primary" disabled={!dirty} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-5">
        <ProfileTabs active="Company" />
        <div className="flex flex-col items-start gap-5 lg:flex-row">
          <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
            <CompanyCard form={form} errors={errors} onChange={change} />
            <ContactCard form={form} errors={errors} onChange={change} />
          </div>
          <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
            <BookingCard form={form} errors={errors} onChange={change} />
            <LogoCard form={form} onChange={change} />
            <Callout tone="info" title="Rates are not set here">
              Your commission rate and annual fee are part of the contract. Ask Beverly if either needs to change.
            </Callout>
          </div>
        </div>
      </div>
      <ConfirmModal
        open={confirmingDiscard}
        title="Discard your changes?"
        body="Your edits to the company profile have not been saved and will be lost."
        confirmLabel="Discard changes"
        cancelLabel="Keep editing"
        danger
        onConfirm={discard}
        onCancel={() => setConfirmingDiscard(false)}
      />
      {toast}
    </FormFrame>
  );
}
