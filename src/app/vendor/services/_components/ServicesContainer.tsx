"use client";

import { Plus, Upload } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { LinkButton } from "@/components/ui";
import { useGetSupplierServicesQuery } from "@/redux/api/vendor/servicesApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toService } from "./mappers";
import { ServiceList } from "./service-list";

export default function ServicesContainer() {
  const { data, isLoading, error, refetch } = useGetSupplierServicesQuery();
  if (isLoading) return <PageSkeleton />;
  if (!data) return <LoadFailed error={error} onRetry={refetch} />;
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
      <ServiceList services={data.data.map(toService)} />
    </>
  );
}
