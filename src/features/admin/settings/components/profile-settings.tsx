"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, PageBody, SettingRow } from "@/components/ui";
import { SectionTitle, SettingInput } from "./settings-parts";
import { SettingsTabs } from "./settings-tabs";

type Form = { name: string; email: string; current: string; next: string; confirm: string };
type Errors = Partial<Record<keyof Form, string>>;
type RowSpec = { key: keyof Form; title: string; hint: string; widthClass: string; type?: string; placeholder?: string };

const initial: Form = { name: "Amira Nasser", email: "amira.nasser@beverlygroup.com", current: "", next: "", confirm: "" };

const passwordField = { type: "password", widthClass: "sm:w-[260px]", placeholder: "••••••••••" } as const;

const profileRows: RowSpec[] = [
  { key: "name", title: "Full name", hint: "Shown on every booking you approve", widthClass: "sm:w-[260px]" },
  { key: "email", title: "Work email", hint: "Used to sign in and to receive alerts", widthClass: "sm:w-[340px]", type: "email" },
];

const passwordRows: RowSpec[] = [
  { key: "current", title: "Current password", hint: "The one you use today", ...passwordField },
  { key: "next", title: "New password", hint: "At least 10 characters", ...passwordField },
  { key: "confirm", title: "Confirm new password", hint: "Must match the new password", ...passwordField },
];

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your name";
  if (!/^\S+@\S+\.\S+$/.test(form.email)) errors.email = "Enter a valid email address";
  if (form.current || form.next || form.confirm) {
    if (!form.current) errors.current = "Enter your current password";
    if (form.next.length < 10) errors.next = "Use at least 10 characters";
    if (form.confirm !== form.next) errors.confirm = "Passwords do not match";
  }
  return errors;
}

export function ProfileSettings() {
  const [form, setForm] = useState<Form>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saved, setSaved] = useState(false);

  function save() {
    const next = validate(form);
    setErrors(next);
    if (Object.keys(next).length === 0) {
      setSaved(true);
      setForm((f) => ({ ...f, current: "", next: "", confirm: "" }));
    }
  }

  function cancel() {
    setForm(initial);
    setErrors({});
    setSaved(false);
  }

  const renderRow = (r: RowSpec) => (
    <SettingRow key={r.key} title={r.title} hint={errors[r.key] ?? r.hint}>
      <SettingInput
        widthClass={r.widthClass}
        aria-label={r.title}
        invalid={!!errors[r.key]}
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
        <div className="flex flex-wrap items-center justify-end gap-3">
          {saved && (
            <span role="status" className="mr-auto inline-flex items-center gap-1.5 text-[14px] font-medium text-success-ink">
              <CheckCircle2 size={16} /> Changes saved
            </span>
          )}
          <Button onClick={cancel}>Cancel</Button>
          <Button variant="primary" onClick={save}>
            Save changes
          </Button>
        </div>
      </PageBody>
    </>
  );
}
