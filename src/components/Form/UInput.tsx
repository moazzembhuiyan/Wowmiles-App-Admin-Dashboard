"use client";

import { Form, Input, InputNumber } from "antd";
import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

type UInputProps = {
  name: string;
  label?: ReactNode;
  type?: "text" | "email" | "password" | "number" | "url" | "tel";
  placeholder?: string;
  size?: "small" | "middle" | "large";
  disabled?: boolean;
  autoComplete?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  min?: number;
  max?: number;
  step?: number;
  help?: ReactNode;
  className?: string;
};

export default function UInput({
  name,
  label,
  type = "text",
  placeholder,
  size,
  disabled,
  autoComplete,
  prefix,
  suffix,
  min,
  max,
  step,
  help,
  className,
}: UInputProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Form.Item
          label={label}
          htmlFor={name}
          validateStatus={error ? "error" : ""}
          help={error?.message ?? help}
          className={className}
        >
          {type === "password" ? (
            <Input.Password {...field} id={name} size={size} placeholder={placeholder} disabled={disabled} autoComplete={autoComplete} />
          ) : type === "number" ? (
            <InputNumber
              {...field}
              id={name}
              size={size}
              placeholder={placeholder}
              disabled={disabled}
              min={min}
              max={max}
              step={step}
              prefix={prefix}
              suffix={suffix}
              className="!w-full"
            />
          ) : (
            <Input
              {...field}
              id={name}
              type={type}
              size={size}
              placeholder={placeholder}
              disabled={disabled}
              autoComplete={autoComplete}
              prefix={prefix}
              suffix={suffix}
            />
          )}
        </Form.Item>
      )}
    />
  );
}
