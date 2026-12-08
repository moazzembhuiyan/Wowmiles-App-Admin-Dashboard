"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Result } from "antd";
import Link from "next/link";
import { useState } from "react";
import FormWrapper from "@/components/Form/FormWrapper";
import UInput from "@/components/Form/UInput";
import { useForgetPasswordMutation } from "@/redux/api/authApi";
import { forgotPassSchema, type ForgotPassValues } from "@/schema/authSchema";
import AuthHead from "../../_components/AuthHead";

export default function ForgotPassForm() {
  const [forgetPassword, { isLoading }] = useForgetPasswordMutation();
  const [sentTo, setSentTo] = useState<string | null>(null);

  const onSubmit = async ({ email }: ForgotPassValues) => {
    const address = email.trim().toLowerCase();
    // The backend answers the same for every address; so do we.
    await forgetPassword({ email: address }).unwrap().catch(() => null);
    setSentTo(address);
  };

  if (sentTo)
    return (
      <Result
        status="success"
        title="Check your email"
        subTitle={`If ${sentTo} has an account, a link to set a new password is on its way. The link works once and expires soon.`}
        extra={
          <Link href="/login">
            <Button type="primary" size="large">
              Back to sign in
            </Button>
          </Link>
        }
      />
    );

  return (
    <>
      <AuthHead title="Forgot password" subtitle="Enter your account email and we will send you a link to set a new password." />
      <FormWrapper<ForgotPassValues> onSubmit={onSubmit} resolver={zodResolver(forgotPassSchema)}>
        <UInput name="email" type="email" label="Email" placeholder="you@company.com" size="large" autoComplete="email" />
        <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
          Send reset link
        </Button>
      </FormWrapper>
      <p className="mt-6 text-center">
        <Link href="/login" className="font-semibold text-brand hover:underline">
          Back to sign in
        </Link>
      </p>
    </>
  );
}
