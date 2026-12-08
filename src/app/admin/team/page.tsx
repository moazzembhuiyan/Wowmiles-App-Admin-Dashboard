import type { Metadata } from "next";
import TeamContainer from "./_components/TeamContainer";

export const metadata: Metadata = { title: "Team and roles" };

export default function TeamPage() {
  return <TeamContainer />;
}
