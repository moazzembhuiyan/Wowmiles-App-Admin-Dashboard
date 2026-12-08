"use client";

import { Form, Input } from "antd";
import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

type UTextAreaProps = {
  name: string;
  label?: ReactNode;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
  disabled?: boolean;
  className?: string;
};

export default function UTextArea({ name, label, placeholder, rows = 4, maxLength, disabled, className }: UTextAreaProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Form.Item label={label} htmlFor={name} validateStatus={error ? "error" : ""} help={error?.message} className={className}>
          <Input.TextArea
            {...field}
            id={name}
            rows={rows}
            placeholder={placeholder}
            maxLength={maxLength}
            showCount={!!maxLength}
            disabled={disabled}
          />
        </Form.Item>
      )}
    />
  );
}
