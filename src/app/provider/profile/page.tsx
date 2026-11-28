import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { ProfileForm } from "@/features/provider/profile/components/profile-form";

export const metadata: Metadata = { title: "Company profile" };

export default function CompanyProfilePage() {
  return (
    <>
      <PageMeta title="Company profile" subtitle="What agents see about Anantara Experiences" />
      <ProfileForm />
    </>
  );
}
