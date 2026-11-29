import type { Metadata } from "next";
import { Plus } from "lucide-react";
import { Can } from "@/features/auth/can";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody, ServerPager } from "@/components/ui";
import { readPaging, type SearchParams } from "@/lib/paging";
import { listEvents } from "@/features/admin/events/api";
import { EventsList } from "@/features/admin/events/components/events-list";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  const { rows, kpis, page } = await listEvents(await readPaging(searchParams));
  return (
    <>
      <PageMeta
        title="Events"
        subtitle="Campaigns, budgets and miles awarded"
        actions={
          <Can permission="events.write">
            <LinkButton href="/events/new">
              <Plus size={16} /> <span className="hidden sm:inline">New event</span>
            </LinkButton>
          </Can>
        }
      />
      <PageBody>
        <EventsList rows={rows} kpis={kpis} />
        <ServerPager info={page} noun="events" />
      </PageBody>
    </>
  );
}
