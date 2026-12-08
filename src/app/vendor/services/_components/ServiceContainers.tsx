"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import { useGetSupplierServiceQuery } from "@/redux/api/vendor/servicesApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { toService } from "./mappers";
import { ServiceDetail } from "./service-detail";
import { ServiceForm } from "./service-form";

/** OLD `getService`: a 404 means the service does not exist. */
function useService(id: string) {
  const query = useGetSupplierServiceQuery(id);
  const notFound = (query.error as { status?: unknown } | undefined)?.status === 404;
  return { ...query, notFound, service: query.data ? toService(query.data.data) : null };
}

export function ServiceDetailContainer({ id }: { id: string }) {
  const { service, isLoading, notFound, error, refetch } = useService(id);
  if (isLoading) return <PageSkeleton />;
  if (notFound) return <RouteNotFound homeHref="/vendor/services" homeLabel="All services" />;
  if (!service) return <LoadFailed error={error} onRetry={refetch} />;
  return <ServiceDetail service={service} />;
}

export function ServiceEditContainer({ id }: { id: string }) {
  const { service, isLoading, notFound, error, refetch } = useService(id);
  if (isLoading) return <PageSkeleton />;
  if (notFound) return <RouteNotFound homeHref="/vendor/services" homeLabel="All services" />;
  if (!service) return <LoadFailed error={error} onRetry={refetch} />;
  return (
    <>
      <PageMeta title={`Edit ${service.name}`} subtitle="Changes to a live service go back to Beverly for review" />
      <ServiceForm key={service.id} service={service} />
    </>
  );
}
