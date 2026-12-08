import type { ReactNode } from "react";

export default function AuthHead({ title, subtitle }: { title: string; subtitle?: ReactNode }) {
  return (
    <div className="mb-8">
      <h1 className="text-[28px] font-extrabold leading-tight tracking-tight text-ink sm:text-[32px]">{title}</h1>
      {subtitle && <p className="mt-2 text-ink-tertiary">{subtitle}</p>}
    </div>
  );
}
