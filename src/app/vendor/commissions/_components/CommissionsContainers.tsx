"use client";

import { Plus } from "lucide-react";
import { useMemo } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { PageSkeleton } from "@/components/layout/page-skeleton";
import { RouteNotFound } from "@/components/layout/route-states";
import { LinkButton, PageBody } from "@/components/ui";
import { useGetSupplierStatementsQuery } from "@/redux/api/vendor/commissionsApi";
import { LoadFailed } from "../../_shared/LoadFailed";
import { CommissionsList } from "./commissions-list";
import { toStatements } from "./mappers";
import { QueryForm } from "./query-form";
import { StatementDetail } from "./statement-detail";

function useStatements() {
  const query = useGetSupplierStatementsQuery();
  const statements = useMemo(() => (query.data ? toStatements(query.data.data) : null), [query.data]);
  return { ...query, statements };
}

export function CommissionsContainer() {
  const { statements, isLoading, error, refetch } = useStatements();
  if (isLoading) return <PageSkeleton />;
  if (!statements) return <LoadFailed error={error} onRetry={refetch} />;
  return (
    <>
      <PageMeta
        title="Commissions"
        subtitle="What you owe Beverly for the miles your bookings earned"
        actions={
          <LinkButton href="/vendor/commissions/fund" size="lg">
            <Plus size={16} />
            Loyalty fund
          </LinkButton>
        }
      />
      <PageBody>
        <CommissionsList statements={statements} />
      </PageBody>
    </>
  );
}

const notFound = <RouteNotFound homeHref="/vendor/commissions" homeLabel="All statements" />;

export function StatementContainer({ id }: { id: string }) {
  const { statements, isLoading, error, refetch } = useStatements();
  if (isLoading) return <PageSkeleton />;
  if (!statements) return <LoadFailed error={error} onRetry={refetch} />;
  const statement = statements.find((s) => s.id === id);
  if (!statement) return notFound;
  return (
    <>
      <PageMeta title={statement.period} subtitle={`${statement.reference} · due ${statement.dueDate}`} />
      <StatementDetail key={statement.id} statement={statement} />
    </>
  );
}

export function QueryContainer({ id }: { id: string }) {
  const { statements, isLoading, error, refetch } = useStatements();
  if (isLoading) return <PageSkeleton />;
  if (!statements) return <LoadFailed error={error} onRetry={refetch} />;
  const statement = statements.find((s) => s.id === id);
  if (!statement || statement.status === "running") return notFound;
  return (
    <>
      <PageMeta title="Raise a query" subtitle={`On statement ${statement.reference} · ${statement.period}`} />
      <QueryForm statement={statement} />
    </>
  );
}
