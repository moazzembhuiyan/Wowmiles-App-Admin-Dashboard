import type { Metadata } from "next";
import ProfileContainer from "./_components/ProfileContainer";

export const metadata: Metadata = { title: "Company profile" };

export default function CompanyProfilePage() {
  return <ProfileContainer />;
}
