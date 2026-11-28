"use client";

import { CircleCheck, CircleX, Eye, Upload } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { Card, Pill, RowMenu, TableWrap, tdClass, thClass, type MenuItem, type PillTone } from "@/components/ui";
import { eur, milesFor, type Booking, type BookingStatus } from "@/features/admin/bookings/data/booking";
import { Checkbox } from "./booking-parts";

const statusTone: Record<BookingStatus, PillTone> = {
  Overdue: "error",
  "Awaiting supplier": "neutral",
  Confirmed: "success",
};

export type RowAction = "approve" | "correct" | "reject";

type BookingTableProps = {
  rows: Booking[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onToggleAll: () => void;
  onRowAction: (booking: Booking, action: RowAction) => void;
  footer: ReactNode;
};

function waitingNote(b: Booking) {
  return b.status === "Confirmed" ? b.agency : `${b.agency} · waiting ${b.waitingDays} days`;
}

/** Kebab menu items for a reservation; decisions are hidden once it is confirmed. */
function menuItems(b: Booking, router: ReturnType<typeof useRouter>, onAction: BookingTableProps["onRowAction"]): MenuItem[] {
  const view: MenuItem = { label: "View details", icon: Eye, onClick: () => router.push(`/bookings/${b.id}`) };
  if (b.status === "Confirmed") return [view];
  return [
    view,
    { label: "Approve", icon: CircleCheck, onClick: () => onAction(b, "approve") },
    { label: "Request correction", icon: Upload, onClick: () => onAction(b, "correct") },
    { label: "Reject", icon: CircleX, danger: true, onClick: () => onAction(b, "reject") },
  ];
}

/** Selectable reservation list: a table from md up, cards below. */
export function BookingTable({ rows, selectedIds, onToggle, onToggleAll, onRowAction, footer }: BookingTableProps) {
  const router = useRouter();
  const allChecked = rows.length > 0 && rows.every((b) => selectedIds.includes(b.id));
  const menu = (b: Booking) => <RowMenu label={`Actions for ${b.id}`} items={menuItems(b, router, onRowAction)} />;

  return (
    <Card>
      <div className="hidden md:block">
        <TableWrap>
          <table className="w-full min-w-[900px] border-collapse text-left">
            <thead>
              <tr className="bg-surface-alt">
                <th className="w-[54px] py-3.5 pl-5">
                  <Checkbox checked={allChecked} onChange={onToggleAll} label="Select all on page" />
                </th>
                <th className={thClass}>Reservation</th>
                <th className={thClass}>Supplier</th>
                <th className={thClass}>Service</th>
                <th className={thClass}>Value</th>
                <th className={thClass}>Miles</th>
                <th className={thClass}>Status</th>
                <th className="w-14 px-3">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {rows.map((b) => (
                <tr
                  key={b.id}
                  onClick={() => router.push(`/bookings/${b.id}`)}
                  className="cursor-pointer border-t border-hairline hover:bg-surface-alt"
                >
                  <td className="py-3.5 pl-5">
                    <Checkbox
                      checked={selectedIds.includes(b.id)}
                      onChange={() => onToggle(b.id)}
                      label={`Select ${b.id}`}
                    />
                  </td>
                  <td className="px-5 py-3.5">
                    <Link
                      href={`/bookings/${b.id}`}
                      onClick={(e) => e.stopPropagation()}
                      className="block text-[16px] font-medium leading-6 tracking-[-0.016px] text-ink hover:text-brand"
                    >
                      {b.id}
                    </Link>
                    <p className="text-[14px] leading-5 text-ink-tertiary">{waitingNote(b)}</p>
                  </td>
                  <td className={`${tdClass} text-ink-tertiary`}>{b.supplier}</td>
                  <td className={`${tdClass} text-ink-tertiary`}>{b.service}</td>
                  <td className={`${tdClass} text-ink-tertiary`}>{eur(b.value)}</td>
                  <td className="px-5 py-3.5 text-[18px] font-bold leading-7 text-warning-ink">{milesFor(b.value)}</td>
                  <td className="px-5 py-3.5">
                    <Pill tone={statusTone[b.status]}>{b.status}</Pill>
                  </td>
                  <td className="px-3 py-3.5">{menu(b)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableWrap>
      </div>

      <ul className="md:hidden">
        {rows.map((b) => (
          <li key={b.id} className="flex items-start gap-3 border-t border-hairline px-4 py-4 first:border-0">
            <div className="pt-1">
              <Checkbox checked={selectedIds.includes(b.id)} onChange={() => onToggle(b.id)} label={`Select ${b.id}`} />
            </div>
            <Link href={`/bookings/${b.id}`} className="flex min-w-0 flex-1 flex-col gap-1.5">
              <div className="flex items-start justify-between gap-2">
                <span className="text-[16px] font-medium leading-6 text-ink">{b.id}</span>
                <Pill tone={statusTone[b.status]}>{b.status}</Pill>
              </div>
              <span className="text-[14px] leading-5 text-ink-tertiary">{waitingNote(b)}</span>
              <span className="text-[14px] leading-5 text-ink-tertiary">
                {b.supplier} · {b.service} · {eur(b.value)}
              </span>
              <span className="text-[16px] font-bold text-warning-ink">{milesFor(b.value)} miles</span>
            </Link>
            {menu(b)}
          </li>
        ))}
      </ul>

      {rows.length === 0 && (
        <div className="border-t border-hairline px-5 py-14 text-center">
          <p className="text-[14px] font-semibold text-ink-tertiary">No reservations match</p>
          <p className="mt-1 text-[12px] text-ink-tertiary">Try another search or filter.</p>
        </div>
      )}

      {footer}
    </Card>
  );
}
