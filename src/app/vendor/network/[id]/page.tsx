import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { PageMeta } from "@/components/layout/page-meta";
import { getAgency } from "@/features/vendor/network/api";
import { AgencyDetail } from "@/features/vendor/network/components/agency-detail";
import { agencyTier } from "@/features/vendor/network/types";

export const metadata: Metadata = { title: "Agency" };

export default async function AgencyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const agency = await getAgency(decodeURIComponent(id));
  if (!agency) notFound();

  return (
    <>
      <PageMeta title={agency.name} subtitle={`${agency.country} · ${agencyTier(agency)}`} />
      <AgencyDetail agency={agency} />
    </>
  );
}
