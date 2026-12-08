import type { ApiMessage, ApiTicket } from "@/redux/api/vendor/supportApi";
import { ago, shortDate } from "../../_shared/action";
import { ABOUT_CATEGORIES, type Message, type RequestStatus, type SupportRequest } from "./support";

/** Mapping from OLD support/api.ts, applied to RTK Query data. */
const ABOUT_LABEL = Object.fromEntries(Object.entries(ABOUT_CATEGORIES).map(([label, code]) => [code, label]));

function statusOf(t: ApiTicket): RequestStatus {
  if (t.status === "closed") return "Closed";
  return t.waitingOn === "support" ? "Waiting on Beverly" : "Open";
}

export function toRequest(t: ApiTicket): SupportRequest {
  return {
    id: t.id,
    reference: t.publicId,
    subject: t.subject,
    about: ABOUT_LABEL[t.category] ?? "Other",
    opened: shortDate(t.createdAt),
    lastReply: t.lastMessage ? `${t.lastMessage.from === "admin" ? "Beverly" : "You"}, ${ago(t.lastMessage.at)}` : "No replies yet",
    status: statusOf(t),
  };
}

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** A conversation message, oldest first as the backend returns them. */
export function toMessage(m: ApiMessage, i: number): Message {
  const staff = m.sender?.role === "admin";
  const name = m.sender?.name ?? "WowMiles";
  return {
    id: m._id ?? m.id ?? String(i),
    who: staff ? `${name} · Beverly` : name,
    initials: initials(name),
    when: new Date(m.createdAt).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }),
    text: m.text ?? "",
    mine: !staff,
  };
}
