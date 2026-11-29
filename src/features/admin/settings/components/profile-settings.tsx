"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, PageBody, SettingRow, WriteGate } from "@/components/ui";
import { changeOwnPassword, saveProfileName } from "../actions";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

type Form = { name: string; email: string; current: string; next: string; confirm: string };
type Errors = Partial<Record<keyof Form, string>>;
type RowSpec = { key: keyof Form; readOnly?: boolean; title: string; hint: string; widthClass: string; type?: string; placeholder?: string };


const passwordField = { type: "password", widthClass: "sm:w-[260px]", placeholder: "••••••••••" } as const;

const profileRows: RowSpec[] = [
  { key: "name", title: "Full name", hint: "Shown on every booking you approve", widthClass: "sm:w-[260px]" },
  { key: "email", title: "Work email", hint: "Used to sign in. This cannot be changed here", readOnly: true, widthClass: "sm:w-[340px]", type: "email" },
];

const passwordRows: RowSpec[] = [
  { key: "current", title: "Current password", hint: "The one you use today", ...passwordField },
  { key: "next", title: "New password", hint: "At least 10 characters", ...passwordField },
  { key: "confirm", title: "Confirm new password", hint: "Must match the new password", ...passwordField },
];

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your name";
  if (form.current || form.next || form.confirm) {
    if (!form.current) errors.current = "Enter your current password";
    if (form.next.length < 10) errors.next = "Use at least 10 characters";
    if (form.confirm !== form.next) errors.confirm = "Passwords do not match";
  }
  return errors;
}

export function ProfileSettings({ name, email }: { name: string; email: string }) {
  const initial: Form = { name, email, current: "", next: "", confirm: "" };
  const [form, setForm] = useState<Form>(initial);
  const [savedName, setSavedName] = useState(name);
  const [pending, startSave] = useTransition();
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);

  function save() {
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length > 0) return;
    const wantsPassword = !!(form.current || form.next || form.confirm);
    const nameChanged = form.name.trim() !== savedName;
    if (!wantsPassword && !nameChanged) return setSaved(true);
    startSave(async () => {
      if (nameChanged) {
        const result = await saveProfileName(form.name.trim());
        if (!result.ok) return setErrors({ name: result.error });
        setSavedName(form.name.trim());
      }
      if (wantsPassword) {
        const result = await changeOwnPassword(form.current, form.next);
        if (!result.ok) return setErrors({ current: result.error });
        window.location.assign(result.data.signInPath);
        return;
      }
      setSaved(true);
    });
  }

  function cancel() {
    setForm({ ...initial, name: savedName });
    setErrors({});
    setSaved(false);
  }

  const renderRow = (r: RowSpec) => (
    <SettingRow key={r.key} title={r.title} hint={errors[r.key] ?? r.hint}>
      <SettingInput
        widthClass={r.widthClass}
        aria-label={r.title}
        invalid={!!errors[r.key]}
        readOnly={r.readOnly}
        type={r.type ?? "text"}
        placeholder={r.placeholder}
        value={form[r.key]}
        onChange={(e) => {
          setSaved(false);
          setForm((f) => ({ ...f, [r.key]: e.target.value }));
        }}
      />
    </SettingRow>
  );

  return (
    <>
      <PageMeta title="Settings" subtitle="Programme rules and your own account" />
      <PageBody className="!pt-8">
        <SettingsTabs />
        <Card>
          <SectionTitle title="Your profile" hint="How your name and contact details appear across the console" />
          {profileRows.map(renderRow)}
        </Card>
        <Card>
          <SectionTitle title="Password" hint="Changing it signs you out everywhere else" />
          {passwordRows.map(renderRow)}
        </Card>
        <WriteGate>
        <div className="flex flex-wrap items-center justify-end gap-3">
          {saved && (
            <span role="status" className="mr-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-success-ink">
              <CheckCircle2 size={16} /> Changes saved
            </span>
          )}
          <Button onClick={cancel}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={pending}>
            {pending ? "Saving…" : "Save changes"}
          </Button>
        </div>
        </WriteGate>
      </PageBody>
    </>
  );
}
