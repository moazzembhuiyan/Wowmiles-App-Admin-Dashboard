"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button, Result, Spin } from "antd";
import Link from "next/link";
import { useState } from "react";
import FormWrapper from "@/components/Form/FormWrapper";
import UInput from "@/components/Form/UInput";
import { useResetPasswordMutation, useVerifyResetLinkQuery } from "@/redux/api/authApi";
import { resetPassSchema, type ResetPassValues } from "@/schema/authSchema";
import { parseApiError } from "@/utils/customMessage";
import AuthHead from "../../_components/AuthHead";
import toast from "react-hot-toast";

function Expired() {
  return (
    <Result
      status="warning"
      title="This link has expired"
      subTitle="Reset links work once and expire after a short time. Ask for a new one."
      extra={
        <Link href="/forgot-password">
          <Button type="primary" size="large">
            Send a new link
          </Button>
        </Link>
      }
    />
  );
}

export default function ResetPassForm({ token }: { token?: string }) {
  const link = useVerifyResetLinkQuery(token ?? "", { skip: !token });
  const [resetPassword, { isLoading }] = useResetPasswordMutation();
  const [done, setDone] = useState(false);
  const [expired, setExpired] = useState(false);

  if (!token || link.isError || expired) return <Expired />;
  if (link.isLoading) return <Spin size="large" className="!flex justify-center" />;

  if (done)
    return (
      <Result
        status="success"
        title="Password updated"
        subTitle="Sign in with your new password. Every other session on this account has been signed out."
        extra={
          <Link href="/login">
            <Button type="primary" size="large">
              Sign in
            </Button>
          </Link>
        }
      />
    );

  const onSubmit = async ({ password }: ResetPassValues) => {
    try {
      await resetPassword({ token, password }).unwrap();
      setDone(true);
    } catch (err) {
      const parsed = parseApiError(err);
      if (parsed.status === 401) setExpired(true);
      else toast.error(parsed.message);
    }
  };

  const email = link.data?.data.email;
  return (
    <>
      <AuthHead title="Set a new password" subtitle={email ? `For ${email}.` : undefined} />
      <FormWrapper<ResetPassValues> onSubmit={onSubmit} resolver={zodResolver(resetPassSchema)}>
        <UInput
          name="password"
          type="password"
          label="New password"
          size="large"
          autoComplete="new-password"
          help="At least 10 characters, with a number and a capital letter."
        />
        <UInput name="confirmPassword" type="password" label="Repeat new password" size="large" autoComplete="new-password" />
        <Button type="primary" htmlType="submit" size="large" block loading={isLoading}>
          Update password
        </Button>
      </FormWrapper>
    </>
  );
}
