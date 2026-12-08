import type { Metadata } from "next";
import ProfileContainer from "./_components/ProfileContainer";

export const metadata: Metadata = { title: "My profile" };

export default function ProfilePage() {
  return <ProfileContainer />;
}
