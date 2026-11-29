import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { getSession } from "@/features/auth/session";
import { VendorShell } from "@/features/vendor/vendor-shell";

async function Scope({ children }: { children: React.ReactNode }) {
  const name = (await getSession())?.name ?? "";
  const initials = name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]!.toUpperCase()).join("");
  return <VendorShell person={name ? { name, initials } : undefined}>{children}</VendorShell>;
}

export default function VendorLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Scope>{children}</Scope>
    </Suspense>
  );
}
