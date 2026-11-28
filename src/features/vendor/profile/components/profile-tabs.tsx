import { SegmentedLinks } from "@/components/ui";

export type ProfileTab = "Company" | "Destinations" | "Documents";

const TABS: { label: ProfileTab; href: string }[] = [
  { label: "Company", href: "/vendor/profile" },
  { label: "Destinations", href: "/vendor/profile/destinations" },
  { label: "Documents", href: "/vendor/profile/documents" },
];

/** Switches between the three company profile pages. */
export function ProfileTabs({ active }: { active: ProfileTab }) {
  return <SegmentedLinks items={TABS} active={active} />;
}
