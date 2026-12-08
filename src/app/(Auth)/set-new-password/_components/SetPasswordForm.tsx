"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "antd";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import toast from "react-hot-toast";
import FormWrapper from "@/components/Form/FormWrapper";
import UInput from "@/components/Form/UInput";
import { roleHome } from "@/config/roles";
import { useChangePasswordMutation, useSignInMutation } from "@/redux/api/authApi";
import { logout, selectUser, setUser } from "@/redux/features/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { changePassSchema, type ChangePassValues } from "@/schema/authSchema";
import { parseApiError } from "@/utils/customMessage";
import { toSession } from "@/utils/session";
import AuthHead from "../../_components/AuthHead";

/**
 * An invited account replaces its emailed temporary password. Changing it ends every session
 * on the backend, so we sign in again with the new password.
 */
export default function SetPasswordForm() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector(selectUser);
  const [changePassword, change] = useChangePasswordMutation();
  const [signIn, login] = useSignInMutation();

  useEffect(() => {
    if (!user) router.replace("/login");
  }, [user, router]);

  const onSubmit = async ({ currentPassword, password }: ChangePassValues) => {
    if (!user) return;
    try {
      await changePassword({ currentPassword, password }).unwrap();
    } catch (err) {
      const parsed = parseApiError(err);
      toast.error(parsed.status === 403 ? "The temporary password is not correct." : parsed.message);
      return;
    }
    try {
      const res = await signIn({ email: user.email, password }).unwrap();
      const session = toSession(res.data);
      if (!session) throw new Error();
      dispatch(setUser(session));
      toast.success("Password set.");
      router.replace(roleHome[session.user.role]);
    } catch {
      dispatch(logout());
      router.replace("/login");
    }
  };

  return (
    <>
      <AuthHead title="Set your password" subtitle="Replace the temporary password from your invitation email." />
      <FormWrapper<ChangePassValues> onSubmit={onSubmit} resolver={zodResolver(changePassSchema)}>
        <UInput name="currentPassword" type="password" label="Temporary password" size="large" autoComplete="current-password" />
        <UInput
          name="password"
          type="password"
          label="New password"
          size="large"
          autoComplete="new-password"
          help="At least 10 characters, with a number and a capital letter."
        />
        <UInput name="confirmPassword" type="password" label="Repeat new password" size="large" autoComplete="new-password" />
        <Button type="primary" htmlType="submit" size="large" block loading={change.isLoading || login.isLoading}>
          Set password
        </Button>
      </FormWrapper>
    </>
  );
}
