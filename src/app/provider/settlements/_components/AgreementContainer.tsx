"use client";

import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import ErrorState from "@/components/shared/ErrorState";
import { PageBody } from "@/components/ui";
import { useGetProviderAgreementQuery } from "@/redux/api/provider/settlementsApi";
import { parseApiError } from "@/utils/customMessage";
import { AgreementView } from "./agreement-view";
import { toAgreement } from "./mappers";

export default function AgreementContainer() {
  const { data, isLoading, isError, error, refetch } = useGetProviderAgreementQuery();
  // No agreement issued yet is a normal state, not an error.
  const missing = isError && parseApiError(error).code === "AGREEMENT_NOT_FOUND";

  return (
    <>
      <PageMeta title="Agreement" subtitle="Your commercial terms with Beverly Group" />
      {isLoading ? (
        <PageSkeleton />
      ) : isError && !missing ? (
        <PageBody>
          <ErrorState error={error} onRetry={refetch} />
        </PageBody>
      ) : (
        <AgreementView agreement={data && !missing ? toAgreement(data.data) : null} />
      )}
    </>
  );
}
