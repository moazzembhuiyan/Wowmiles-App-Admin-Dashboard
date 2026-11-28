"use client";

import { Writable } from "@/features/auth/can";
import { useState } from "react";
import { Send } from "lucide-react";
import { Button, Card, CardHeader, Textarea } from "@/components/ui";
import { cn } from "@/lib/cn";
import type { Message } from "@/features/admin/support/data/support";

/** Conversation history plus a reply box. Sending hands the text to `onSend`. */
export function TicketThread({ messages, onSend }: { messages: Message[]; onSend: (text: string) => void }) {
  const [reply, setReply] = useState("");
  const text = reply.trim();

  function send() {
    if (!text) return;
    onSend(text);
    setReply("");
  }

  return (
    <>
      <Card>
        <CardHeader title="Conversation" />
        <div className="flex flex-col gap-3 px-5 pb-5">
          {messages.map((m, i) => (
            <div key={i} className={cn("flex flex-col gap-1.5 rounded-[14px] px-4 py-3.5", m.staff ? "bg-info-subtle" : "bg-surface-alt")}>
              <div className="flex items-center gap-2 text-[14px] leading-5">
                <p className="min-w-0 flex-1 truncate font-medium text-ink">{m.who}</p>
                <p className="shrink-0 text-ink-tertiary">{m.when}</p>
              </div>
              <p className="text-[16px] leading-6 text-ink-tertiary">{m.text}</p>
            </div>
          ))}
        </div>
      </Card>
      <Writable>
      <Card>
        <CardHeader title="Reply" />
        <div className="flex flex-col gap-3 px-5 pb-[18px]">
          <Textarea
            value={reply}
            onChange={(e) => setReply(e.target.value)}
            rows={3}
            placeholder="Write a reply…"
            aria-label="Reply"
            className="resize-none"
          />
          <div className="flex justify-end">
            <Button variant="primary" disabled={!text} onClick={send}>
              <Send size={15} /> Send reply
            </Button>
          </div>
        </div>
      </Card>
      </Writable>
    </>
  );
}
