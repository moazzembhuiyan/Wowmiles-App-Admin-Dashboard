import { SegmentedLinks } from "@/components/ui";

const items = [
  { label: "Agencies", href: "/agencies" },
  { label: "Consultants", href: "/agencies/consultants" },
];

/** Agencies / Consultants switcher shown above both directories. */
export function AgencySwitch({ active }: { active: "Agencies" | "Consultants" }) {
  return <SegmentedLinks items={items} active={active} />;
}
