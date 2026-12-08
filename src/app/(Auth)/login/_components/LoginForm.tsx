"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Alert, Button } from "antd";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import FormWrapper from "@/components/Form/FormWrapper";
import UInput from "@/components/Form/UInput";
import { roleHome, safeReturnPath, SET_PASSWORD_PATH } from "@/config/roles";
import { useSignInMutation } from "@/redux/api/authApi";
import { baseApi } from "@/redux/api/baseApi";
import { setUser } from "@/redux/features/authSlice";
import { useAppDispatch } from "@/redux/hooks";
import { loginSchema, type LoginValues } from "@/schema/authSchema";
import { parseApiError } from "@/utils/customMessage";
import { toSession } from "@/utils/session";
import AuthHead from "../../_components/AuthHead";

export default function LoginForm({ next, expired }: { next?: string; expired?: boolean }) {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const [signIn, { isLoading }] = useSignInMutation();
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (values: LoginValues) => {
    setError(null);
    try {
      const res = await signIn({ email: values.email.trim().toLowerCase(), password: values.password }).unwrap();
      const session = toSession(res.data);
      if (!session) {
        setError("This account does not have access to the dashboard.");
        return;
      }
      dispatch(baseApi.util.resetApiState());
      dispatch(setUser(session));
      const { role, mustChangePassword } = session.user;
      router.replace(mustChangePassword ? SET_PASSWORD_PATH : (safeReturnPath(next, role) ?? roleHome[role]));
    } catch (err) {
      const parsed = parseApiError(err, "Could not sign in. Try again.");
      setError(parsed.status === 401 ? "That email and password do not match an account." : parsed.message);
    }
  };

  return (
    <>
      <AuthHead title="Sign in" subtitle="Admin, provider and supplier accounts all sign in here." />
      {expired && <Alert type="warning" showIcon className="!mb-6" title="Session expired. Sign in again to continue." />}
      <FormWrapper<LoginValues> onSubmit={onSubmit} resolver={zodResolver(loginSchema)}>
        <UInput name="email" type="email" label="Email" placeholder="you@company.com" size="large" autoComplete="email" />
        <UInput
          name="password"
          type="password"
          label="Password"
          placeholder="Enter your password"
          size="large"
          autoComplete="current-password"
        />
        <div className="-mt-2 mb-6 text-right">
          <Link href="/forgot-password" className="font-semibold text-brand hover:underline">
            Forgot password?
          </Link>
        </div>
        {error && <Alert type="error" showIcon className="!mb-6" title={error} />}
        <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
          Sign in
        </Button>
      </FormWrapper>
    </>
  );
}
