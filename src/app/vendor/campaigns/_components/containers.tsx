"use client";

import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import {
  useGetSupplierCampaignQuery,
  useGetSupplierCampaignsQuery,
  useGetSupplierCheckInEventQuery,
  useGetSupplierCheckInEventsQuery,
  useGetSupplierLiveServicesQuery,
} from "@/redux/api/vendor/campaignsApi";
import { parseApiError } from "@/utils/customMessage";
import { LoadFailed } from "../../_shared/LoadFailed";
import { CampaignDetail } from "./campaign-detail";
import { CampaignForm } from "./campaign-form";
import { CampaignList } from "./campaign-list";
import { EDITABLE_STATUSES } from "./campaigns";
import { CheckInFlow } from "./check-in-flow";
import { toCampaign, toEvent } from "./mappers";

const isNotFound = (error: unknown) => parseApiError(error).status === 404;
const HOME = "/vendor/campaigns";

export function CampaignListContainer() {
  const campaigns = useGetSupplierCampaignsQuery();
  // Same as OLD: a failing events call only hides the check-in button.
  const events = useGetSupplierCheckInEventsQuery();
  if (campaigns.isLoading || events.isLoading) return <PageSkeleton />;
  if (campaigns.isError || !campaigns.data) return <LoadFailed error={campaigns.error} onRetry={campaigns.refetch} />;
  const eventId = events.data?.data[0]?.id ?? null;
  return <CampaignList campaigns={campaigns.data.data.map(toCampaign)} eventId={eventId} />;
}

export function NewCampaignContainer() {
  const services = useGetSupplierLiveServicesQuery();
  if (services.isLoading) return <PageSkeleton />;
  if (services.isError || !services.data) return <LoadFailed error={services.error} onRetry={services.refetch} />;
  return <CampaignForm services={services.data.data.map((s) => ({ id: s.id, name: s.name }))} />;
}

export function CampaignDetailContainer({ id }: { id: string }) {
  const campaign = useGetSupplierCampaignQuery(id);
  if (campaign.isLoading) return <PageSkeleton />;
  if (campaign.isError && isNotFound(campaign.error)) return <RouteNotFound homeHref={HOME} />;
  if (campaign.isError || !campaign.data) return <LoadFailed error={campaign.error} onRetry={campaign.refetch} />;
  return <CampaignDetail campaign={toCampaign(campaign.data.data)} />;
}

export function EditCampaignContainer({ id }: { id: string }) {
  const campaign = useGetSupplierCampaignQuery(id, { refetchOnMountOrArgChange: true });
  const services = useGetSupplierLiveServicesQuery();
  if (campaign.isLoading || services.isLoading) return <PageSkeleton />;
  if (campaign.isError && isNotFound(campaign.error)) return <RouteNotFound homeHref={HOME} />;
  if (campaign.isError || !campaign.data) return <LoadFailed error={campaign.error} onRetry={campaign.refetch} />;
  if (services.isError || !services.data) return <LoadFailed error={services.error} onRetry={services.refetch} />;
  const c = toCampaign(campaign.data.data);
  if (!EDITABLE_STATUSES.includes(c.status)) return <RouteNotFound homeHref={HOME} />;
  return <CampaignForm key={c.id} services={services.data.data.map((s) => ({ id: s.id, name: s.name }))} campaign={c} />;
}

/** The `id` is the event id; only published events are open for check-in. */
export function CheckInContainer({ eventId }: { eventId: string }) {
  const event = useGetSupplierCheckInEventQuery(eventId);
  if (event.isLoading) return <PageSkeleton />;
  if (event.isError && isNotFound(event.error)) return <RouteNotFound homeHref={HOME} />;
  if (event.isError || !event.data) return <LoadFailed error={event.error} onRetry={event.refetch} />;
  if (event.data.data.status !== "published") return <RouteNotFound homeHref={HOME} />;
  return <CheckInFlow key={event.data.data.id} event={toEvent(event.data.data)} />;
}
