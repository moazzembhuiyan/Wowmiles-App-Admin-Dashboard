"use client";

import { CalendarDays, Eye, Pause, Play, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { PageMeta } from "@/components/layout/page-meta";
import { useGlobalSearch } from "@/components/layout/search-context";
import { Button, ConfirmModal, DataTable, FilterMenu, PageBody, PillTabs, PrimaryCell, RowActions, useToast } from "@/components/ui";
import { euro, formatMiles, listings as seed, type Listing, type ListingStatus } from "../data/listings";
import { ListingStatusPill } from "./listing-status-pill";
import { NewListingModal } from "./new-listing-modal";

const PAGE_SIZE = 6;
const ALL_CATEGORIES = "All categories";
const tabOrder: ListingStatus[] = ["Live", "Paused", "In review"];

export function ListingsList() {
  const { search } = useGlobalSearch();
  const [rows, setRows] = useState<Listing[]>(seed);
  const [status, setStatus] = useState<ListingStatus>("Live");
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [page, setPage] = useState(1);
  const [pausing, setPausing] = useState<Listing | null>(null);
  const [adding, setAdding] = useState(false);
  const { toast, show } = useToast();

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

  const setListingStatus = (target: Listing, next: ListingStatus) =>
    setRows((prev) => prev.map((r) => (r.id === target.id ? { ...r, status: next } : r)));

  const pause = (target: Listing) => {
    setListingStatus(target, "Paused");
    setPausing(null);
    show("Listing paused. Agents can no longer redeem it.");
  };

  const resume = (target: Listing) => {
    setListingStatus(target, "Live");
    show("Listing is live again");
  };

  const addListing = (listing: Listing) => {
    setRows((prev) => [listing, ...prev]);
    setAdding(false);
    setStatus("In review");
    setPage(1);
    show("Listing sent for review");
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
              cell: (r) => <PrimaryCell title={r.title} sub={`${r.place} · ${r.duration.toLowerCase()}`} href={`/provider/listings/${r.id}`} />,
            },
            { header: "Category", cell: (r) => <span className="text-ink-tertiary">{r.category}</span> },
            { header: "Miles price", cell: (r) => <span className="text-ink-tertiary">{formatMiles(r.miles)}</span> },
            { header: "You settle at", cell: (r) => <span className="text-ink-tertiary">{euro(r.settleEuro)}</span> },
            { header: "Confirmation", cell: (r) => <span className="text-ink-tertiary">{r.confirmation}</span> },
            { header: "Status", cell: (r) => <ListingStatusPill status={r.status} /> },
          ]}
          actions={(r) => (
            <RowActions
              viewHref={`/provider/listings/${r.id}`}
              viewLabel={`View ${r.title}`}
              menuLabel={`Actions for ${r.title}`}
              items={[
                { label: "View listing", icon: Eye, href: `/provider/listings/${r.id}` },
                { label: "Manage availability", icon: CalendarDays, href: `/provider/listings/${r.id}/availability` },
                ...(r.status === "Live" ? [{ label: "Pause listing", icon: Pause, onClick: () => setPausing(r) }] : []),
                ...(r.status === "Paused" ? [{ label: "Resume listing", icon: Play, onClick: () => resume(r) }] : []),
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
      {adding && <NewListingModal onSubmit={addListing} onClose={() => setAdding(false)} />}
      {toast}
    </>
  );
}
