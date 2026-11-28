import { api } from "@/lib/api";
import { ago, shortDate } from "@/features/vendor/action";
import { ABOUT_CATEGORIES, type Message, type RequestStatus, type SupportRequest } from "./data/support";

type ApiTicket = {
  id: string;
  publicId: string;
  subject: string;
  category: string;
  status: "open" | "pending" | "closed";
  waitingOn: "support" | "you" | null;
  lastMessage: { text: string; at: string; from: "requester" | "admin" } | null;
  createdAt: string;
};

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

export async function listRequests(): Promise<SupportRequest[]> {
  const { data } = await api<ApiTicket[]>("/tickets", { query: { tab: "all", limit: 100 } });
  return data.map(toRequest);
}

type ApiMessage = { _id?: string; id?: string; text?: string; createdAt: string; sender: { name?: string; role?: string } | null };

const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join("");

/** A ticket with its conversation, oldest message first. */
export async function getConversation(id: string): Promise<{ request: SupportRequest; messages: Message[] }> {
  const [ticket, messages] = await Promise.all([
    api<ApiTicket>(`/tickets/${id}`),
    api<ApiMessage[]>(`/messages/chat/${id}`, { query: { limit: 100 } }),
  ]);
  return {
    request: toRequest(ticket.data),
    messages: messages.data.map((m, i) => {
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
    }),
  };
}
