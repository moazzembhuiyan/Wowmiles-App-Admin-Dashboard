"use client";

import { Form, Select } from "antd";
import type { ReactNode } from "react";
import { Controller, useFormContext } from "react-hook-form";

type Option = { label: ReactNode; value: string | number };

type USelectProps = {
  name: string;
  label?: ReactNode;
  options: Option[];
  placeholder?: string;
  mode?: "multiple" | "tags";
  disabled?: boolean;
  allowClear?: boolean;
  showSearch?: boolean;
  loading?: boolean;
  className?: string;
};

export default function USelect({
  name,
  label,
  options,
  placeholder,
  mode,
  disabled,
  allowClear,
  showSearch,
  loading,
  className,
}: USelectProps) {
  const { control } = useFormContext();
  return (
    <Controller
      name={name}
      control={control}
      render={({ field, fieldState: { error } }) => (
        <Form.Item label={label} htmlFor={name} validateStatus={error ? "error" : ""} help={error?.message} className={className}>
          <Select
            {...field}
            id={name}
            options={options}
            placeholder={placeholder}
            mode={mode}
            disabled={disabled}
            allowClear={allowClear}
            showSearch={showSearch ? { optionFilterProp: "label" } : undefined}
            loading={loading}
          />
        </Form.Item>
      )}
    />
  );
}
