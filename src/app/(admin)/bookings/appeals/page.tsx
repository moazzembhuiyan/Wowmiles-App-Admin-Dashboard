import type { Metadata } from "next";
import { AppealList } from "@/features/admin/bookings/components/appeal-list";
import { PageMeta } from "@/components/layout/page-meta";

export const metadata: Metadata = { title: "Appeals" };

export default function AppealsPage() {
  return (
    <>
      <PageMeta title="Appeals" subtitle="Agents disputing a supplier’s rejection" />
      <AppealList />
    </>
  );
}
