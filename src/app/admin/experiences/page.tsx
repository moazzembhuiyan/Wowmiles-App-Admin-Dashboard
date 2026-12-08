import type { Metadata } from "next";
import { Suspense } from "react";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ExperiencesContainer from "./_components/ExperiencesContainer";

export const metadata: Metadata = { title: "Experiences" };

export default function ExperiencesPage() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <ExperiencesContainer />
    </Suspense>
  );
}
