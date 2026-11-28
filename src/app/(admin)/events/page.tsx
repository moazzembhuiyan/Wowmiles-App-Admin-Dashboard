import { Plus } from "lucide-react";
import { PageMeta } from "@/components/layout/page-meta";
import { LinkButton, PageBody } from "@/components/ui";
import { EventsList } from "@/features/admin/events/components/events-list";

export default function EventsPage() {
  return (
    <>
      <PageMeta
        title="Events"
        subtitle="Campaigns, budgets and miles awarded"
        actions={
          <LinkButton href="/events/new">
            <Plus size={16} /> <span className="hidden sm:inline">New event</span>
          </LinkButton>
        }
      />
      <PageBody>
        <EventsList />
      </PageBody>
    </>
  );
}
