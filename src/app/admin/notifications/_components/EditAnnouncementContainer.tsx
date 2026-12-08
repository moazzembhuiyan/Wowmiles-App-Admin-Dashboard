"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import ErrorState from "@/components/shared/ErrorState";
import { useGetAnnouncementQuery } from "@/redux/api/notificationsApi";
import { parseApiError } from "@/utils/customMessage";
import { ComposeForm } from "./compose-form";
import { toComposeInitial } from "./mappers";

export default function EditAnnouncementContainer({ id }: { id: string }) {
  // Always load fresh: the form must start from what is stored now.
  const { data, isLoading, isError, error, refetch } = useGetAnnouncementQuery(id, { refetchOnMountOrArgChange: true });

  if (isLoading) return <PageSkeleton />;
  if (isError) {
    const { status } = parseApiError(error);
    if (status === 404 || status === 400) return <RouteNotFound homeHref="/admin/notifications" homeLabel="Back to notifications" />;
    return <ErrorState error={error} onRetry={refetch} />;
  }
  const initial = data ? toComposeInitial(data.data) : null;
  if (!initial) return <RouteNotFound homeHref="/admin/notifications" homeLabel="Back to notifications" />;

  return (
    <>
      <PageMeta
        title="Edit announcement"
        subtitle={initial.status === "draft" ? "Finish the draft, then save or send it" : "Change what is scheduled to go out"}
      />
      {/* Keyed so a refetch with new values remounts the form with them. */}
      <ComposeForm key={`${initial.id}:${initial.scheduledAt}`} initial={initial} />
    </>
  );
}
