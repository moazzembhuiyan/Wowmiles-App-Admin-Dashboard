import type { Metadata } from "next";
import { PageMeta } from "@/components/layout/page-meta";
import { getProfile } from "@/features/provider/profile/api";
import { ProfileForm } from "@/features/provider/profile/components/profile-form";

export const metadata: Metadata = { title: "Company profile" };

export default async function CompanyProfilePage() {
  const { form, account, title } = await getProfile();
  return (
    <>
      <PageMeta title="Company profile" subtitle={`What agents see about ${title}`} />
      <ProfileForm initial={form} account={account} />
    </>
  );
}
