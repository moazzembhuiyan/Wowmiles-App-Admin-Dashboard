"use client";

import { useState, useTransition } from "react";
import { CheckCircle2 } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Card, PageBody, SettingRow, WriteGate } from "@/components/ui";
import { useCan } from "@/hooks/can";
import { useLogout } from "@/hooks/useLogout";
import { useChangePasswordMutation, useUpdateProfileMutation } from "@/redux/api/authApi";
import { updateUser } from "@/redux/features/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { changePassSchema } from "@/schema/authSchema";
import { getApiErrorMessage } from "@/utils/customMessage";
import { SectionTitle, SettingInput } from "../../settings/_components/settings-parts";
import { SettingsTabs } from "../../settings/_components/settings-tabs";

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
  { key: "next", title: "New password", hint: "At least 10 characters, with a number and a capital letter", ...passwordField },
  { key: "confirm", title: "Confirm new password", hint: "Must match the new password", ...passwordField },
];

function validate(form: Form): Errors {
  const errors: Errors = {};
  if (!form.name.trim()) errors.name = "Enter your name";
  if (form.current || form.next || form.confirm) {
    // Same rules as the backend: see changePassSchema.
    const parsed = changePassSchema.safeParse({ currentPassword: form.current, password: form.next, confirmPassword: form.confirm });
    if (!parsed.success) {
      const field = { currentPassword: "current", password: "next", confirmPassword: "confirm" } as const;
      for (const issue of parsed.error.issues) {
        const key = field[issue.path[0] as keyof typeof field];
        if (key && !errors[key]) errors[key] = issue.message;
      }
    }
  }
  return errors;
}

export function ProfileSettings({ name, email }: { name: string; email: string }) {
  const initial: Form = { name, email, current: "", next: "", confirm: "" };
  const [form, setForm] = useState<Form>(initial);
  const [savedName, setSavedName] = useState(name);
  const [pending, startSave] = useTransition();
  const dispatch = useAppDispatch();
  const [updateProfile] = useUpdateProfileMutation();
  const [changePassword] = useChangePasswordMutation();
  const [logout] = useLogout();
  // Settings tabs only for roles that may open Settings; everyone else just has this page.
  const showTabs = useCan()("settings.view");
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
        try {
          await updateProfile({ name: form.name.trim() }).unwrap();
        } catch (err) {
          return setErrors({ name: getApiErrorMessage(err) });
        }
        setSavedName(form.name.trim());
        // The header shows the name from the auth slice.
        dispatch(updateUser({ name: form.name.trim() }));
      }
      if (wantsPassword) {
        try {
          await changePassword({ currentPassword: form.current, password: form.next }).unwrap();
        } catch (err) {
          return setErrors({ current: getApiErrorMessage(err) });
        }
        // The backend ends every session after a password change, so sign in again.
        await logout();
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
        {showTabs && <SettingsTabs />}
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
