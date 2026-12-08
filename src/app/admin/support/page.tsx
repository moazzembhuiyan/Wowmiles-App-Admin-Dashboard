import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import SupportContainer from "./_components/SupportContainer";

export const metadata: Metadata = { title: "Support" };

export default function SupportPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <SupportContainer />
    </Suspense>
  );
}
