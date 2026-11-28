"use client";

import { useState } from "react";
import { Button, Callout, ConfirmModal, FormFrame, useToast } from "@/components/ui";
import type { AccountRow, ProfileErrors, ProfileForm as Form } from "@/features/provider/profile/data/profile";
import { saveProfile } from "@/features/provider/profile/actions";
import { isDirty, validateProfile } from "@/features/provider/profile/data/validation";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import { AccountCard } from "./account-card";
import { CompanyCard } from "./company-card";
import { ContactCard } from "./contact-card";

export function ProfileForm({ initial, account }: { initial: Form; account: AccountRow[] }) {
  const { toast, show } = useToast();
  const [saved, setSaved] = useState<Form>(initial);
  const [form, setForm] = useState<Form>(initial);
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<ProfileErrors>({});
  const [confirmingDiscard, setConfirmingDiscard] = useState(false);

  const dirty = isDirty(form, saved);
  useUnsavedWarning(dirty);

  const change = <K extends keyof Form>(key: K, value: Form[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const save = async () => {
    const next = validateProfile(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    setPending(true);
    const result = await saveProfile(form);
    setPending(false);
    if (result.ok) {
      setSaved(form);
      show("Company profile saved");
    } else show(result.error);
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
          <Button size="lg" variant="primary" disabled={!dirty} pending={pending} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-col gap-4 lg:flex-1">
          <CompanyCard form={form} errors={errors} onChange={change} />
          <ContactCard form={form} errors={errors} onChange={change} />
        </div>
        <div className="flex w-full flex-col gap-4 lg:w-[340px] lg:shrink-0">
          <Callout tone="warning" title="Contact does not mean commission">
            Agents can call you directly, but miles can only be spent through a redemption in WowMiles. An off-platform
            booking earns nothing for either of you.
          </Callout>
          <AccountCard rows={account} />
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
