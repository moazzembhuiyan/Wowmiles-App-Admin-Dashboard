"use client";

import { CalendarDays, Eye, Pause, Play, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Button, ConfirmModal, DataTable, FilterMenu, PageBody, PillTabs, PrimaryCell, RowActions, useToast } from "@/components/ui";
import { euro, formatMiles, type Listing, type ListingStatus } from "./data/listings";
import { useListingActions } from "./actions";
import { ListingStatusPill } from "./listing-status-pill";
import { NewListingModal } from "./new-listing-modal";

const PAGE_SIZE = 6;
const ALL_CATEGORIES = "All categories";
const tabOrder: ListingStatus[] = ["Live", "Paused", "In review"];

export function ListingsList({ rows }: { rows: Listing[] }) {
  const { search } = useGlobalSearch();
  // Opens on the first tab that has listings, so a lone listing in review is not hidden behind an empty Live tab.
  const [status, setStatus] = useState<ListingStatus>(() => tabOrder.find((s) => rows.some((r) => r.status === s)) ?? "Live");
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [page, setPage] = useState(1);
  const [pausing, setPausing] = useState<Listing | null>(null);
  const [deleting, setDeleting] = useState<Listing | null>(null);
  const [adding, setAdding] = useState(false);
  const { toast, show } = useToast();
  const { deleteListing, pauseListing, resumeListing } = useListingActions();

  const categories = useMemo(() => [ALL_CATEGORIES, ...new Set(rows.map((r) => r.category))], [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter(
      (r) =>
        r.status === status &&
        (category === ALL_CATEGORIES || r.category === category) &&
        (!q || [r.title, r.place, r.category].some((v) => v.toLowerCase().includes(q))),
    );
  }, [rows, status, category, search]);

  const pause = async (target: Listing) => {
    const result = await pauseListing(target.id);
    setPausing(null);
    show(result.ok ? "Listing paused. Agents can no longer redeem it." : result.error);
  };

  const remove = async (target: Listing) => {
    const result = await deleteListing(target.id);
    setDeleting(null);
    show(result.ok ? "Listing deleted" : result.error);
  };

  const resume = async (target: Listing) => {
    const result = await resumeListing(target.id);
    show(result.ok ? "Listing is live again" : result.error);
  };

  const added = () => {
    setAdding(false);
    setStatus("In review");
    setPage(1);
    show("Listing saved as a draft. Open it to send it for review.");
  };

  const changeFilter = <T,>(set: (value: T) => void) => (value: T) => {
    set(value);
    setPage(1);
  };

  return (
    <>
      <PageMeta
        title="Listings"
        subtitle="What agents can redeem their miles on with you"
        actions={
          <Button variant="primary" onClick={() => setAdding(true)}>
            <Plus size={16} /> <span className="hidden sm:inline">Add a listing</span>
          </Button>
        }
      />
      <PageBody>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <PillTabs
            label="Listing status"
            value={status}
            onChange={(key) => changeFilter(setStatus)(key as ListingStatus)}
            tabs={tabOrder.map((s) => ({ key: s, label: s, count: rows.filter((r) => r.status === s).length }))}
          />
          <FilterMenu heading="Category" options={categories} value={category} onChange={changeFilter(setCategory)} />
        </div>

        <DataTable
          rows={filtered}
          rowKey={(r) => r.id}
          paging={{ page, onChange: setPage, pageSize: PAGE_SIZE }}
          noun="listings"
          empty={`No ${status.toLowerCase()} listings match`}
          columns={[
            {
              header: "Experience",
              width: "26%",
              cell: (r) => <PrimaryCell title={r.title} sub={r.duration ? `${r.place} · ${r.duration.toLowerCase()}` : r.place} href={`/provider/listings/${r.id}`} />,
            },
            { header: "Category", cell: (r) => <span className="text-ink-tertiary">{r.category}</span> },
            { header: "Miles price", cell: (r) => <span className="text-ink-tertiary">{formatMiles(r.miles)}</span> },
            { header: "You settle at", cell: (r) => <span className="text-ink-tertiary">{euro(r.settleEuro)}</span> },
            { header: "Confirmation", cell: (r) => <span className="text-ink-tertiary">{r.confirmation}</span> },
            { header: "Status", cell: (r) => <ListingStatusPill status={r.status} raw={r.rawStatus} /> },
          ]}
          actions={(r) => (
            <RowActions
              viewHref={`/provider/listings/${r.id}`}
              viewLabel={`View ${r.title}`}
              menuLabel={`Actions for ${r.title}`}
              items={[
                { label: "View listing", icon: Eye, href: `/provider/listings/${r.id}` },
                { label: "Manage availability", icon: CalendarDays, href: `/provider/listings/${r.id}/availability` },
                ...(r.canPause ? [{ label: "Pause listing", icon: Pause, onClick: () => setPausing(r) }] : []),
                ...(r.canResume ? [{ label: "Resume listing", icon: Play, onClick: () => resume(r) }] : []),
                ...(r.editable ? [{ label: "Delete listing", icon: Trash2, danger: true, onClick: () => setDeleting(r) }] : []),
              ]}
            />
          )}
        />
      </PageBody>

      {pausing && (
        <ConfirmModal
          title="Pause this listing?"
          body={`${pausing.title} will disappear from the catalogue. Requests you have already confirmed are not affected, and you can resume it at any time.`}
          confirmLabel="Pause listing"
          cancelLabel="Keep live"
          onConfirm={() => pause(pausing)}
          onCancel={() => setPausing(null)}
        />
      )}
      {deleting && (
        <ConfirmModal
          title="Delete this listing?"
          body={`${deleting.title} will be removed for good. This cannot be undone.`}
          confirmLabel="Delete listing"
          cancelLabel="Keep it"
          onConfirm={() => remove(deleting)}
          onCancel={() => setDeleting(null)}
        />
      )}
      {adding && <NewListingModal onCreated={added} onClose={() => setAdding(false)} />}
      {toast}
    </>
  );
}
