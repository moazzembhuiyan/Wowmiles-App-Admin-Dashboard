import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import NewVendorContainer from "./_components/NewVendorContainer";

export const metadata: Metadata = { title: "Add vendor" };

export default function NewVendorPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <NewVendorContainer />
    </Suspense>
  );
}
