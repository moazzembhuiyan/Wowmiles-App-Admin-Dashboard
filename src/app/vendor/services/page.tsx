import type { Metadata } from "next";
import { Plus, Upload } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton } from "@/components/ui";
import { listServices } from "@/features/vendor/services/api";
import { ServiceList } from "@/features/vendor/services/components/service-list";

export const metadata: Metadata = { title: "Services" };

export default async function ServicesPage() {
  const services = await listServices();
  return (
    <>
      <PageMeta
        title="Services"
        subtitle="What agents can book and earn miles on"
        actions={
          <>
            <LinkButton href="/vendor/services/import" variant="secondary">
              <Upload size={16} />
              <span className="hidden sm:inline">Import</span>
            </LinkButton>
            <LinkButton href="/vendor/services/new">
              <Plus size={16} />
              <span className="hidden sm:inline">Add service</span>
            </LinkButton>
          </>
        }
      />
      <ServiceList services={services} />
    </>
  );
}
