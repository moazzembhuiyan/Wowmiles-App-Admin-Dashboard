"use client";

import { useState, type FormEvent } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { Button, Callout, Card, CardHeader, Field, FormFrame, Input, LinkButton, Panel, SettingRow, Switch, useToast } from "@/components/ui";
import { useUnsavedWarning } from "@/lib/use-unsaved-warning";
import {
  PASSWORD_MIN_LENGTH,
  accountEmail,
  initialPreferences,
  initialProfile,
  noPasswords,
  preferenceRows,
  type Passwords,
  type PreferenceKey,
  type Profile,
} from "../data/account";

type Errors = Partial<Record<keyof Profile | keyof Passwords, string>>;

function validate(profile: Profile, passwords: Passwords): Errors {
  const errors: Errors = {};
  if (!profile.name.trim()) errors.name = "Enter your full name.";
  if (profile.phone.trim() && !/^[+\d][\d\s()-]{5,}$/.test(profile.phone.trim())) errors.phone = "Enter a valid phone number.";

  const changingPassword = Object.values(passwords).some(Boolean);
  if (changingPassword) {
    if (!passwords.current) errors.current = "Enter your current password.";
    if (passwords.next.length < PASSWORD_MIN_LENGTH) errors.next = `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
    else if (passwords.next === passwords.current) errors.next = "Choose a password you have not used here.";
    if (passwords.confirm !== passwords.next) errors.confirm = "The passwords do not match.";
  }
  return errors;
}

export function AccountForm() {
  const { toast, show } = useToast();
  const [saved, setSaved] = useState({ profile: initialProfile, preferences: initialPreferences });
  const [profile, setProfile] = useState<Profile>(initialProfile);
  const [passwords, setPasswords] = useState<Passwords>(noPasswords);
  const [preferences, setPreferences] = useState(initialPreferences);
  const [errors, setErrors] = useState<Errors>({});

  const dirty =
    JSON.stringify({ profile, preferences }) !== JSON.stringify(saved) || Object.values(passwords).some(Boolean);
  useUnsavedWarning(dirty);

  const setProfileField = (key: keyof Profile) => (e: { target: { value: string } }) => {
    setProfile((p) => ({ ...p, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };
  const setPasswordField = (key: keyof Passwords) => (e: { target: { value: string } }) => {
    setPasswords((p) => ({ ...p, [key]: e.target.value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };
  const togglePreference = (key: PreferenceKey, on: boolean) => setPreferences((p) => ({ ...p, [key]: on }));

  function reset() {
    setProfile(saved.profile);
    setPreferences(saved.preferences);
    setPasswords(noPasswords);
    setErrors({});
  }

  function save(e: FormEvent) {
    e.preventDefault();
    const next = validate(profile, passwords);
    setErrors(next);
    if (Object.keys(next).length) return;
    const passwordChanged = Boolean(passwords.next);
    setSaved({ profile, preferences });
    setPasswords(noPasswords);
    show(passwordChanged ? "Changes saved and password updated." : "Changes saved.");
  }

  return (
    <form onSubmit={save} noValidate>
      <PageMeta title="My account" subtitle="Your own details, password and what WowMiles emails you" />
      <FormFrame
        actions={
          <>
            <LinkButton href="/vendor/team" variant="secondary" size="lg">
              Back to team
            </LinkButton>
            <Button size="lg" disabled={!dirty} onClick={reset}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="lg" disabled={!dirty}>
              Save changes
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="flex flex-col gap-4">
            <Panel title="Your details">
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Full name" error={errors.name}>
                  <Input size="lg" value={profile.name} invalid={!!errors.name} autoComplete="name" onChange={setProfileField("name")} />
                </Field>
                <Field label="Job title">
                  <Input size="lg" value={profile.jobTitle} onChange={setProfileField("jobTitle")} />
                </Field>
                <Field label="Email" hint="Ask Beverly to change this">
                  <Input size="lg" value={accountEmail} readOnly disabled />
                </Field>
                <Field label="Phone" error={errors.phone}>
                  <Input size="lg" type="tel" value={profile.phone} invalid={!!errors.phone} autoComplete="tel" onChange={setProfileField("phone")} />
                </Field>
              </div>
            </Panel>

            <Panel title="Password" subtitle={`At least ${PASSWORD_MIN_LENGTH} characters. Leave blank to keep your current one.`}>
              <div className="flex flex-col gap-5">
                <Field label="Current password" error={errors.current}>
                  <Input size="lg" type="password" autoComplete="current-password" value={passwords.current} invalid={!!errors.current} placeholder="••••••••••••" onChange={setPasswordField("current")} />
                </Field>
                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <Field label="New password" error={errors.next}>
                    <Input size="lg" type="password" autoComplete="new-password" value={passwords.next} invalid={!!errors.next} placeholder="Enter a new password" onChange={setPasswordField("next")} />
                  </Field>
                  <Field label="Confirm new password" error={errors.confirm}>
                    <Input size="lg" type="password" autoComplete="new-password" value={passwords.confirm} invalid={!!errors.confirm} placeholder="Enter it again" onChange={setPasswordField("confirm")} />
                  </Field>
                </div>
              </div>
            </Panel>
          </div>

          <div className="flex flex-col gap-4">
            <Card>
              <CardHeader title="Email me when" />
              <div className="border-t border-hairline">
                {preferenceRows.map((row) => (
                  <SettingRow key={row.key} title={row.title} hint={row.hint}>
                    <Switch label={row.title} checked={preferences[row.key]} onChange={(on) => togglePreference(row.key, on)} />
                  </SettingRow>
                ))}
              </div>
            </Card>
            <Callout tone="info" title="You are the owner">
              Only the Owner can change billing details, invite people or close the account.
            </Callout>
          </div>
        </div>
      </FormFrame>
      {toast}
    </form>
  );
}
