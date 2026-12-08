"use client";

import { Form } from "antd";
import { useEffect, type ReactNode } from "react";
import {
  FormProvider,
  useForm,
  type DefaultValues,
  type FieldValues,
  type Resolver,
  type SubmitHandler,
  type UseFormReturn,
} from "react-hook-form";

type FormWrapperProps<T extends FieldValues> = {
  onSubmit: (data: T, methods: UseFormReturn<T>) => void | Promise<void>;
  children: ReactNode;
  defaultValues?: DefaultValues<T>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  resolver?: Resolver<T, any, any>;
  /** Clear the fields after a successful submit. */
  resetOnSubmit?: boolean;
  className?: string;
};

/** react-hook-form + antd Form. Fields inside use the U* inputs, which read the form from context. */
export default function FormWrapper<T extends FieldValues = FieldValues>({
  onSubmit,
  children,
  defaultValues,
  resolver,
  resetOnSubmit = false,
  className,
}: FormWrapperProps<T>) {
  const methods = useForm<T>({ defaultValues, resolver });

  useEffect(() => {
    if (defaultValues) methods.reset(defaultValues);
  }, [defaultValues, methods]);

  const submit: SubmitHandler<T> = async (data) => {
    await onSubmit(data, methods);
    if (resetOnSubmit) methods.reset();
  };

  return (
    <FormProvider {...methods}>
      <Form layout="vertical" requiredMark={false} onFinish={methods.handleSubmit(submit)} className={className}>
        {children}
      </Form>
    </FormProvider>
  );
}
