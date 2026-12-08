import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import VendorsContainer from "./_components/VendorsContainer";

export const metadata: Metadata = { title: "Vendors" };

export default function VendorsPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <VendorsContainer />
    </Suspense>
  );
}
