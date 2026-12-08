import type { Metadata } from "next";
import RolesContainer from "../_components/RolesContainer";

export const metadata: Metadata = { title: "Roles" };

export default function TeamRolesPage() {
  return <RolesContainer />;
}
