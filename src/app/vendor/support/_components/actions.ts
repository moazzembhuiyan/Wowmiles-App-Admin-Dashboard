"use client";

import {
  useCloseSupplierTicketMutation,
  useCreateSupplierTicketMutation,
  useReopenSupplierTicketMutation,
  useSendSupplierTicketReplyMutation,
} from "@/redux/api/vendor/supportApi";
import { run, runData, type ActionData, type ActionResult } from "../../_shared/action";
import { ABOUT_CATEGORIES } from "./support";

const MESSAGES: Record<string, string> = {
  TOO_MANY_OPEN_TICKETS: "You have too many open requests. Close one before opening another.",
  TICKET_CLOSED: "This request is closed. Reopen it to reply.",
  TICKET_ALREADY_CLOSED: "This request is already closed.",
  TICKET_NOT_CLOSED: "This request is not closed.",
  REOPEN_WINDOW_PASSED: "This request was closed more than 14 days ago. Open a new request instead.",
  TICKET_NOT_FOUND: "That request no longer exists.",
};

/** OLD support server actions as RTK Query mutations, with the same result contract. */
export function useSupportActions() {
  const [create] = useCreateSupplierTicketMutation();
  const [reply] = useSendSupplierTicketReplyMutation();
  const [close] = useCloseSupplierTicketMutation();
  const [reopen] = useReopenSupplierTicketMutation();

  const createRequest = (
    subject: string,
    about: string,
    message: string,
    idempotencyKey: string,
  ): Promise<ActionData<{ reference: string }>> =>
    runData(async () => {
      const { data } = await create({
        subject,
        category: ABOUT_CATEGORIES[about] ?? "other",
        message,
        idempotencyKey,
      }).unwrap();
      return { reference: data.publicId };
    }, MESSAGES);

  const sendReply = (id: string, text: string): Promise<ActionResult> =>
    run(() => reply({ chatId: id, text }).unwrap(), MESSAGES);

  const closeRequest = (id: string): Promise<ActionResult> => run(() => close(id).unwrap(), MESSAGES);
  const reopenRequest = (id: string): Promise<ActionResult> => run(() => reopen(id).unwrap(), MESSAGES);

  return { createRequest, sendReply, closeRequest, reopenRequest };
}
