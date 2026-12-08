import { SegmentedLinks } from "@/components/ui";

const items = [
  { label: "Agencies", href: "/admin/agencies" },
  { label: "Consultants", href: "/admin/agencies/consultants" },
];

/** Agencies / Consultants switcher shown above both directories. */
export function AgencySwitch({ active }: { active: "Agencies" | "Consultants" }) {
  return <SegmentedLinks items={items} active={active} />;
}
